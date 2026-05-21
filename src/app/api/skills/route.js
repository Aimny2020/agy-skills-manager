import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getAppConfig, resolvePath, parseSkillFile, stringifySkillFile, parseExtensionDirectory } from '@/lib/api-helper';

// GET: Retrieve all skills & extensions, merge active state from target project, and list categories
export async function GET() {
  try {
    const config = getAppConfig();
    const globalSkillsDir = path.join(resolvePath(config.globalStorePath), 'skills');
    const globalExtensionsDir = path.join(resolvePath(config.globalStorePath), 'extensions');
    
    if (!fs.existsSync(globalSkillsDir)) {
      fs.mkdirSync(globalSkillsDir, { recursive: true });
    }
    if (!fs.existsSync(globalExtensionsDir)) {
      fs.mkdirSync(globalExtensionsDir, { recursive: true });
    }

    // Read global skills folders
    const globalSkillFolders = fs.readdirSync(globalSkillsDir, { withFileTypes: true })
      .filter(dirent => dirent.isDirectory())
      .map(dirent => dirent.name);

    // Read global extensions folders
    const globalExtensionFolders = fs.readdirSync(globalExtensionsDir, { withFileTypes: true })
      .filter(dirent => dirent.isDirectory())
      .map(dirent => dirent.name);

    // Read active skills folders in target project
    let activeSkills = new Set();
    let activeExtensions = new Set();
    if (config.targetProjectPath && fs.existsSync(resolvePath(config.targetProjectPath))) {
      const projectSkillsDir = path.join(resolvePath(config.targetProjectPath), '.agents', 'skills');
      if (fs.existsSync(projectSkillsDir)) {
        fs.readdirSync(projectSkillsDir, { withFileTypes: true })
          .filter(dirent => dirent.isDirectory())
          .forEach(dirent => activeSkills.add(dirent.name));
      }

      const projectExtensionsDir = path.join(resolvePath(config.targetProjectPath), '.agents', 'extensions');
      if (fs.existsSync(projectExtensionsDir)) {
        fs.readdirSync(projectExtensionsDir, { withFileTypes: true })
          .filter(dirent => dirent.isDirectory())
          .forEach(dirent => activeExtensions.add(dirent.name));
      }
    }

    const skills = [];
    const extensions = [];
    const categoriesSet = new Set();

    for (const folder of globalSkillFolders) {
      const skillPath = path.join(globalSkillsDir, folder);
      const skillMdPath = path.join(skillPath, 'SKILL.md');
      
      const { manifest } = parseSkillFile(skillMdPath);
      categoriesSet.add(manifest.category);

      skills.push({
        name: folder,
        manifest,
        isActive: activeSkills.has(folder),
        isExtension: false
      });
    }

    for (const folder of globalExtensionFolders) {
      const extPath = path.join(globalExtensionsDir, folder);
      const parsedExt = parseExtensionDirectory(extPath);
      
      categoriesSet.add(parsedExt.manifest.category);

      extensions.push({
        name: folder,
        manifest: parsedExt.manifest,
        subSkills: parsedExt.subSkills,
        isActive: activeExtensions.has(folder),
        isExtension: true
      });
    }

    const categories = Array.from(categoriesSet).sort();

    return NextResponse.json({
      success: true,
      skills,
      extensions,
      categories,
      targetProjectPath: config.targetProjectPath
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST: Create/Import skill or extension with appropriate structures
export async function POST(request) {
  try {
    const config = getAppConfig();
    const globalSkillsDir = path.join(resolvePath(config.globalStorePath), 'skills');
    const globalExtensionsDir = path.join(resolvePath(config.globalStorePath), 'extensions');
    
    if (!fs.existsSync(globalSkillsDir)) {
      fs.mkdirSync(globalSkillsDir, { recursive: true });
    }
    if (!fs.existsSync(globalExtensionsDir)) {
      fs.mkdirSync(globalExtensionsDir, { recursive: true });
    }

    const body = await request.json();
    const { mode, name, localPath, manifest } = body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ success: false, error: '必须输入名称。' }, { status: 400 });
    }

    const folderName = name.toLowerCase().replace(/[^a-z0-9-_]/g, '-');

    if (mode === 'import') {
      if (!localPath) {
        return NextResponse.json({ success: false, error: '导入需要指定本地路径。' }, { status: 400 });
      }

      const sourcePath = resolvePath(localPath);
      if (!fs.existsSync(sourcePath) || !fs.statSync(sourcePath).isDirectory()) {
        return NextResponse.json({ success: false, error: `本地路径 "${localPath}" 不是有效的目录。` }, { status: 400 });
      }

      // Detect if it is an extension (contains a skills/ folder)
      const sourceSkillsSubdir = path.join(sourcePath, 'skills');
      const isExtension = fs.existsSync(sourceSkillsSubdir) && fs.statSync(sourceSkillsSubdir).isDirectory();

      if (isExtension) {
        const destExtPath = path.join(globalExtensionsDir, folderName);
        if (fs.existsSync(destExtPath)) {
          return NextResponse.json({ success: false, error: `扩展文件夹 "${folderName}" 已存在。` }, { status: 400 });
        }

        fs.mkdirSync(destExtPath, { recursive: true });
        fs.cpSync(sourcePath, destExtPath, { recursive: true });

        // Post-process each sub-skill in the extension's skills directory
        const extSkillsDir = path.join(destExtPath, 'skills');
        if (fs.existsSync(extSkillsDir)) {
          const subDirs = fs.readdirSync(extSkillsDir, { withFileTypes: true })
            .filter(dirent => dirent.isDirectory())
            .map(dirent => dirent.name);
          for (const subDir of subDirs) {
            const subSkillPath = path.join(extSkillsDir, subDir);
            const subSkillMdPath = path.join(subSkillPath, 'SKILL.md');
            if (!fs.existsSync(subSkillMdPath)) {
              let parsedManifest = {
                name: subDir,
                description: `扩展 ${folderName} 中的子技能`,
                category: '扩展子技能',
                tags: ['extension-subskill'],
                tools: [],
                mcp: null
              };
              let instructions = `# ${subDir}\n\n该子技能属于扩展 ${folderName}。`;

              const legacyManifestPath = path.join(subSkillPath, 'manifest.json');
              if (fs.existsSync(legacyManifestPath)) {
                try {
                  const raw = fs.readFileSync(legacyManifestPath, 'utf-8');
                  parsedManifest = { ...parsedManifest, ...JSON.parse(raw) };
                  fs.unlinkSync(legacyManifestPath);
                } catch (e) {
                  console.error('Failed to parse sub-skill legacy manifest:', e);
                }
              }

              const readmePath = path.join(subSkillPath, 'README.md');
              const instPath = path.join(subSkillPath, 'instructions.md');
              if (fs.existsSync(instPath)) {
                instructions = fs.readFileSync(instPath, 'utf-8');
                fs.unlinkSync(instPath);
              } else if (fs.existsSync(readmePath)) {
                instructions = fs.readFileSync(readmePath, 'utf-8');
                fs.unlinkSync(readmePath);
              }

              fs.writeFileSync(subSkillMdPath, stringifySkillFile(parsedManifest, instructions), 'utf-8');
            }
          }
        }

        return NextResponse.json({ success: true, folderName, isExtension: true, message: '扩展导入并成功整理。' });
      }

      // Single skill import path
      const destSkillPath = path.join(globalSkillsDir, folderName);
      if (fs.existsSync(destSkillPath)) {
        return NextResponse.json({ success: false, error: `技能文件夹 "${folderName}" 已存在。` }, { status: 400 });
      }

      fs.mkdirSync(destSkillPath, { recursive: true });
      fs.cpSync(sourcePath, destSkillPath, { recursive: true });

      const skillMdPath = path.join(destSkillPath, 'SKILL.md');
      if (!fs.existsSync(skillMdPath)) {
        let parsedManifest = {
          name: name,
          description: '导入的技能',
          category: '未分类',
          tags: ['imported'],
          tools: [],
          mcp: null
        };
        let instructions = '# ' + name + '\n\n导入的技能。';

        const legacyManifestPath = path.join(destSkillPath, 'manifest.json');
        if (fs.existsSync(legacyManifestPath)) {
          try {
            const raw = fs.readFileSync(legacyManifestPath, 'utf-8');
            parsedManifest = { ...parsedManifest, ...JSON.parse(raw) };
            fs.unlinkSync(legacyManifestPath);
          } catch (e) {
            console.error('Failed to parse legacy manifest.json:', e);
          }
        }

        const readmePath = path.join(destSkillPath, 'README.md');
        const instPath = path.join(destSkillPath, 'instructions.md');
        if (fs.existsSync(instPath)) {
          instructions = fs.readFileSync(instPath, 'utf-8');
          fs.unlinkSync(instPath);
        } else if (fs.existsSync(readmePath)) {
          instructions = fs.readFileSync(readmePath, 'utf-8');
          fs.unlinkSync(readmePath);
        }

        const compiledContent = stringifySkillFile(parsedManifest, instructions);
        fs.writeFileSync(skillMdPath, compiledContent, 'utf-8');
      }

      return NextResponse.json({ success: true, folderName, isExtension: false, message: '技能导入并成功转换为 SKILL.md 格式。' });
    } else {
      // Create empty skill path
      const destSkillPath = path.join(globalSkillsDir, folderName);
      if (fs.existsSync(destSkillPath)) {
        return NextResponse.json({ success: false, error: `技能文件夹 "${folderName}" 已存在。` }, { status: 400 });
      }

      fs.mkdirSync(destSkillPath, { recursive: true });
      const skillMdPath = path.join(destSkillPath, 'SKILL.md');

      const newManifest = {
        name: name,
        description: manifest?.description || '新建的自定义技能',
        category: manifest?.category || '通用',
        tags: manifest?.tags || [],
        tools: manifest?.tools || [],
        mcp: manifest?.mcp || null
      };

      const defaultInstructions = `# ${name}\n\n在这里编写技能的系统提示词或说明文档。`;
      const skillFileContent = stringifySkillFile(newManifest, defaultInstructions);
      
      fs.writeFileSync(skillMdPath, skillFileContent, 'utf-8');

      return NextResponse.json({ success: true, folderName, isExtension: false, message: '空白技能创建成功。' });
    }
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
