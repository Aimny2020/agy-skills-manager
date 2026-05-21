import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getAppConfig, resolvePath, parseSkillFile, stringifySkillFile, parseExtensionDirectory } from '@/lib/api-helper';

// GET: Retrieve a specific skill's or extension's details
export async function GET(request, { params }) {
  try {
    const { name } = await params;
    const { searchParams } = new URL(request.url);
    const extension = searchParams.get('extension');
    const config = getAppConfig();

    if (extension) {
      // Get sub-skill details inside an extension
      const globalExtensionsDir = path.join(resolvePath(config.globalStorePath), 'extensions');
      const subSkillPath = path.join(globalExtensionsDir, extension, 'skills', name);
      const skillMdPath = path.join(subSkillPath, 'SKILL.md');
      
      if (!fs.existsSync(skillMdPath)) {
        return NextResponse.json({ success: false, error: `未找到扩展 "${extension}" 中的子技能 "${name}"。` }, { status: 404 });
      }

      const { manifest, instructions } = parseSkillFile(skillMdPath);
      return NextResponse.json({ success: true, manifest, instructions, isSubSkill: true });
    }

    // Check if it is a standalone skill
    const globalSkillsDir = path.join(resolvePath(config.globalStorePath), 'skills');
    const skillPath = path.join(globalSkillsDir, name);

    if (fs.existsSync(skillPath)) {
      const skillMdPath = path.join(skillPath, 'SKILL.md');
      const { manifest, instructions } = parseSkillFile(skillMdPath);
      return NextResponse.json({ success: true, manifest, instructions, isExtension: false });
    }

    // Check if it is an extension
    const globalExtensionsDir = path.join(resolvePath(config.globalStorePath), 'extensions');
    const extPath = path.join(globalExtensionsDir, name);
    
    if (fs.existsSync(extPath)) {
      const parsedExt = parseExtensionDirectory(extPath);
      return NextResponse.json({
        success: true,
        manifest: parsedExt.manifest,
        subSkills: parsedExt.subSkills,
        isExtension: true
      });
    }

    return NextResponse.json({ success: false, error: `未找到技能/扩展 "${name}"。` }, { status: 404 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// PUT: Save updated manifest and instructions into SKILL.md for a skill or a sub-skill
export async function PUT(request, { params }) {
  try {
    const { name } = await params;
    const { searchParams } = new URL(request.url);
    const extension = searchParams.get('extension');
    const config = getAppConfig();

    let skillMdPath = '';
    
    if (extension) {
      const globalExtensionsDir = path.join(resolvePath(config.globalStorePath), 'extensions');
      const subSkillPath = path.join(globalExtensionsDir, extension, 'skills', name);
      skillMdPath = path.join(subSkillPath, 'SKILL.md');
    } else {
      const globalSkillsDir = path.join(resolvePath(config.globalStorePath), 'skills');
      skillMdPath = path.join(globalSkillsDir, name, 'SKILL.md');
    }

    if (!fs.existsSync(skillMdPath)) {
      return NextResponse.json({ success: false, error: `未找到要编辑的文件。` }, { status: 404 });
    }

    const existing = parseSkillFile(skillMdPath);
    const body = await request.json();
    const manifest = body.manifest ? { ...existing.manifest, ...body.manifest } : existing.manifest;
    const instructions = body.instructions !== undefined ? body.instructions : existing.instructions;

    const fileContent = stringifySkillFile(manifest, instructions);
    fs.writeFileSync(skillMdPath, fileContent, 'utf-8');

    return NextResponse.json({ success: true, message: '技能文件保存成功。' });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// DELETE: Delete a skill or extension globally and clean up target project references
export async function DELETE(request, { params }) {
  try {
    const { name } = await params;
    const config = getAppConfig();
    const { targetProjectPath, globalStorePath } = config;

    const globalSkillsDir = path.join(resolvePath(globalStorePath), 'skills');
    const globalExtensionsDir = path.join(resolvePath(globalStorePath), 'extensions');

    const skillPath = path.join(globalSkillsDir, name);
    const extPath = path.join(globalExtensionsDir, name);

    // 1. If it's a standalone skill
    if (fs.existsSync(skillPath)) {
      // Remove from target project if active
      if (targetProjectPath && fs.existsSync(resolvePath(targetProjectPath))) {
        const projectAgentsDir = path.join(resolvePath(targetProjectPath), '.agents');
        const projectSkillsPath = path.join(projectAgentsDir, 'skills', name);
        
        if (fs.existsSync(projectSkillsPath)) {
          fs.rmSync(projectSkillsPath, { recursive: true, force: true });
        }

        const mcpConfigPath = path.join(projectAgentsDir, 'mcp_config.json');
        if (fs.existsSync(mcpConfigPath)) {
          try {
            const mcpData = JSON.parse(fs.readFileSync(mcpConfigPath, 'utf-8'));
            if (mcpData.mcpServers && mcpData.mcpServers[name]) {
              delete mcpData.mcpServers[name];
              fs.writeFileSync(mcpConfigPath, JSON.stringify(mcpData, null, 2), 'utf-8');
            }
          } catch (err) {
            console.error('Error cleaning up project MCP config on delete:', err);
          }
        }
      }

      fs.rmSync(skillPath, { recursive: true, force: true });
      return NextResponse.json({ success: true, message: `技能 "${name}" 已成功删除。` });
    }

    // 2. If it's an extension
    if (fs.existsSync(extPath)) {
      // Remove from target project if active
      if (targetProjectPath && fs.existsSync(resolvePath(targetProjectPath))) {
        const projectAgentsDir = path.join(resolvePath(targetProjectPath), '.agents');
        const projectExtPath = path.join(projectAgentsDir, 'extensions', name);

        if (fs.existsSync(projectExtPath)) {
          // Parse sub-skills of the extension to clean them up from project skills
          const parsedExt = parseExtensionDirectory(extPath);
          for (const subSkill of parsedExt.subSkills) {
            const projectSubSkillPath = path.join(projectAgentsDir, 'skills', subSkill.name);
            if (fs.existsSync(projectSubSkillPath)) {
              fs.rmSync(projectSubSkillPath, { recursive: true, force: true });
            }
          }

          fs.rmSync(projectExtPath, { recursive: true, force: true });
        }

        // Clean up corresponding MCP configurations
        const mcpConfigPath = path.join(projectAgentsDir, 'mcp_config.json');
        if (fs.existsSync(mcpConfigPath)) {
          try {
            const mcpData = JSON.parse(fs.readFileSync(mcpConfigPath, 'utf-8'));
            if (mcpData.mcpServers) {
              const parsedExt = parseExtensionDirectory(extPath);
              let changed = false;
              for (const subSkill of parsedExt.subSkills) {
                if (mcpData.mcpServers[subSkill.name]) {
                  delete mcpData.mcpServers[subSkill.name];
                  changed = true;
                }
              }
              if (changed) {
                fs.writeFileSync(mcpConfigPath, JSON.stringify(mcpData, null, 2), 'utf-8');
              }
            }
          } catch (err) {
            console.error('Error cleaning up project MCP config on delete:', err);
          }
        }
      }

      fs.rmSync(extPath, { recursive: true, force: true });
      return NextResponse.json({ success: true, message: `扩展 "${name}" 已成功删除。` });
    }

    return NextResponse.json({ success: false, error: `未找到技能/扩展 "${name}"。` }, { status: 404 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
