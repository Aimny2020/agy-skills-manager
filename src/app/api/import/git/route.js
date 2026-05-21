import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import util from 'util';
import fs from 'fs';
import path from 'path';
import { getAppConfig, resolvePath, stringifySkillFile, parseSkillFile } from '@/lib/api-helper';

const execPromise = util.promisify(exec);

// Helper function to recursively find a directory matching targetDirName
function findDirRecursive(startPath, targetDirName) {
  if (!fs.existsSync(startPath)) return null;
  const stats = fs.statSync(startPath);
  if (!stats.isDirectory()) return null;

  if (path.basename(startPath).toLowerCase() === targetDirName.toLowerCase()) {
    return startPath;
  }

  const files = fs.readdirSync(startPath);
  for (const file of files) {
    const fullPath = path.join(startPath, file);
    if (fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory()) {
      if (file === '.git' || file === 'node_modules') continue;
      const found = findDirRecursive(fullPath, targetDirName);
      if (found) return found;
    }
  }
  return null;
}

export async function POST(request) {
  try {
    const config = getAppConfig();
    const globalSkillsDir = path.join(resolvePath(config.globalStorePath), 'skills');

    if (!fs.existsSync(globalSkillsDir)) {
      fs.mkdirSync(globalSkillsDir, { recursive: true });
    }

    const body = await request.json();
    const { repoUrl, subSkillName } = body;

    if (!repoUrl || typeof repoUrl !== 'string' || !repoUrl.trim()) {
      return NextResponse.json({ success: false, error: '必须输入 Git 仓库 URL。' }, { status: 400 });
    }

    let finalFolderName = '';
    let finalDestPath = '';

    if (subSkillName && subSkillName.trim()) {
      // Sub-skill extraction mode
      const tempCloneName = `.tmp-clone-${Date.now()}`;
      const tempClonePath = path.join(globalSkillsDir, tempCloneName);

      const cloneCmd = `git clone "${repoUrl}" "${tempClonePath}"`;
      try {
        await execPromise(cloneCmd, { timeout: 60000 });
      } catch (cmdErr) {
        if (fs.existsSync(tempClonePath)) {
          fs.rmSync(tempClonePath, { recursive: true, force: true });
        }
        return NextResponse.json({ 
          success: false, 
          error: `Git 克隆失败: ${cmdErr.stderr || cmdErr.message}。请确保 Git 已安装且该仓库 URL 可公开访问。` 
        }, { status: 500 });
      }

      // Find the sub-skill directory recursively
      const foundSubSkillPath = findDirRecursive(tempClonePath, subSkillName.trim());
      if (!foundSubSkillPath) {
        fs.rmSync(tempClonePath, { recursive: true, force: true });
        return NextResponse.json({ 
          success: false, 
          error: `未在仓库中找到名为 "${subSkillName}" 的子技能。` 
        }, { status: 404 });
      }

      // Calculate sanitized destination folder name
      const sanitizedName = subSkillName.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-');
      const destSkillPath = path.join(globalSkillsDir, sanitizedName);

      finalFolderName = sanitizedName;
      let counter = 1;
      finalDestPath = destSkillPath;
      while (fs.existsSync(finalDestPath)) {
        finalFolderName = `${sanitizedName}-${counter}`;
        finalDestPath = path.join(globalSkillsDir, finalFolderName);
        counter++;
      }

      // Copy the extracted sub-skill to the final destination
      fs.mkdirSync(finalDestPath, { recursive: true });
      fs.cpSync(foundSubSkillPath, finalDestPath, { recursive: true });

      // Clean up the temp clone path
      fs.rmSync(tempClonePath, { recursive: true, force: true });
    } else {
      // Full repo clone mode (normal flow)
      // Extract repository folder name
      let folderName = '';
      try {
        const urlParts = repoUrl.split('/');
        let lastPart = urlParts[urlParts.length - 1];
        if (lastPart.endsWith('.git')) {
          lastPart = lastPart.slice(0, -4);
        }
        folderName = lastPart.toLowerCase().replace(/[^a-z0-9-_]/g, '-');
      } catch (e) {
        folderName = 'git-imported-skill';
      }

      if (!folderName) {
        folderName = 'git-imported-skill';
      }

      const destSkillPath = path.join(globalSkillsDir, folderName);

      // If destination folder already exists, find a unique suffix
      finalFolderName = folderName;
      let counter = 1;
      finalDestPath = destSkillPath;
      while (fs.existsSync(finalDestPath)) {
        finalFolderName = `${folderName}-${counter}`;
        finalDestPath = path.join(globalSkillsDir, finalFolderName);
        counter++;
      }

      // Run git clone command (60 seconds timeout)
      const cloneCmd = `git clone "${repoUrl}" "${finalDestPath}"`;
      try {
        await execPromise(cloneCmd, { timeout: 60000 });
      } catch (cmdErr) {
        if (fs.existsSync(finalDestPath)) {
          fs.rmSync(finalDestPath, { recursive: true, force: true });
        }
        return NextResponse.json({ 
          success: false, 
          error: `Git 克隆失败: ${cmdErr.stderr || cmdErr.message}。请确保 Git 已安装且该仓库 URL 可公开访问。` 
        }, { status: 500 });
      }

      // Clean up .git folder
      const nestedGitPath = path.join(finalDestPath, '.git');
      if (fs.existsSync(nestedGitPath)) {
        fs.rmSync(nestedGitPath, { recursive: true, force: true });
      }
    }

    // Check if the cloned repository contains a 'skills/' directory (making it an extension)
    const clonedSkillsSubdir = path.join(finalDestPath, 'skills');
    const isExtension = fs.existsSync(clonedSkillsSubdir) && fs.statSync(clonedSkillsSubdir).isDirectory();

    if (isExtension) {
      const globalExtensionsDir = path.join(resolvePath(config.globalStorePath), 'extensions');
      if (!fs.existsSync(globalExtensionsDir)) {
        fs.mkdirSync(globalExtensionsDir, { recursive: true });
      }

      let extFolderName = folderName;
      let finalExtDestPath = path.join(globalExtensionsDir, extFolderName);
      let extCounter = 1;
      while (fs.existsSync(finalExtDestPath)) {
        extFolderName = `${folderName}-${extCounter}`;
        finalExtDestPath = path.join(globalExtensionsDir, extFolderName);
        extCounter++;
      }

      // Move the cloned repository from skills to extensions
      fs.renameSync(finalDestPath, finalExtDestPath);

      // Post-process each sub-skill in the extension's skills directory
      const extSkillsDir = path.join(finalExtDestPath, 'skills');
      if (fs.existsSync(extSkillsDir)) {
        const subDirs = fs.readdirSync(extSkillsDir, { withFileTypes: true })
          .filter(dirent => dirent.isDirectory())
          .map(dirent => dirent.name);
        for (const subDir of subDirs) {
          const subSkillPath = path.join(extSkillsDir, subDir);
          const subSkillMdPath = path.join(subSkillPath, 'SKILL.md');
          if (!fs.existsSync(subSkillMdPath)) {
            // Compile legacy skill structure
            let parsedManifest = {
              name: subDir,
              description: `扩展 ${extFolderName} 中的子技能`,
              category: '扩展子技能',
              tags: ['extension-subskill'],
              tools: [],
              mcp: null
            };
            let instructions = `# ${subDir}\n\n该子技能属于扩展 ${extFolderName}。`;
            
            const legacyManifestPath = path.join(subSkillPath, 'manifest.json');
            if (fs.existsSync(legacyManifestPath)) {
              try {
                const raw = fs.readFileSync(legacyManifestPath, 'utf-8');
                parsedManifest = {
                  ...parsedManifest,
                  ...JSON.parse(raw)
                };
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

      return NextResponse.json({
        success: true,
        folderName: extFolderName,
        isExtension: true,
        message: `扩展已成功克隆并导入为 "${extFolderName}"。`
      });
    }

    // Compile legacy configuration files to SKILL.md if SKILL.md doesn't exist (for normal skills)
    const skillMdPath = path.join(finalDestPath, 'SKILL.md');
    if (!fs.existsSync(skillMdPath)) {
      let parsedManifest = {
        name: finalFolderName,
        description: `从 Git 仓库导入的技能: ${repoUrl}`,
        category: 'Git 导入',
        tags: ['git-import'],
        tools: [],
        mcp: null
      };
      let instructions = `# ${finalFolderName}\n\n该技能克隆自 ${repoUrl}。`;

      // Read legacy manifest.json if exists
      const legacyManifestPath = path.join(finalDestPath, 'manifest.json');
      if (fs.existsSync(legacyManifestPath)) {
        try {
          const raw = fs.readFileSync(legacyManifestPath, 'utf-8');
          parsedManifest = {
            ...parsedManifest,
            ...JSON.parse(raw)
          };
          fs.unlinkSync(legacyManifestPath);
        } catch (parseErr) {
          console.error('Failed to parse legacy cloned manifest:', parseErr);
        }
      }

      // Read README/instructions if exists
      const readmePath = path.join(finalDestPath, 'README.md');
      const instPath = path.join(finalDestPath, 'instructions.md');
      if (fs.existsSync(instPath)) {
        instructions = fs.readFileSync(instPath, 'utf-8');
        fs.unlinkSync(instPath);
      } else if (fs.existsSync(readmePath)) {
        instructions = fs.readFileSync(readmePath, 'utf-8');
        fs.unlinkSync(readmePath);
      }

      // Compile into SKILL.md
      const fileContent = stringifySkillFile(parsedManifest, instructions);
      fs.writeFileSync(skillMdPath, fileContent, 'utf-8');
    } else {
      // If SKILL.md already exists, just make sure its 'name' is correct
      try {
        const existing = parseSkillFile(skillMdPath);
        if (!existing.manifest.name) {
          existing.manifest.name = finalFolderName;
          fs.writeFileSync(skillMdPath, stringifySkillFile(existing.manifest, existing.instructions), 'utf-8');
        }
      } catch (e) {
        console.error('Error post-processing existing SKILL.md during clone:', e);
      }
    }

    return NextResponse.json({ 
      success: true, 
      folderName: finalFolderName, 
      isExtension: false,
      message: `仓库已成功克隆并导入为技能 "${finalFolderName}"。` 
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
