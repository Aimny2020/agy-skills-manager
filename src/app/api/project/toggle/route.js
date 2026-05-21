import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getAppConfig, resolvePath, parseSkillFile, parseExtensionDirectory } from '@/lib/api-helper';

export async function POST(request) {
  try {
    const config = getAppConfig();
    const { targetProjectPath, globalStorePath } = config;

    if (!targetProjectPath) {
      return NextResponse.json({ success: false, error: '未配置目标项目路径。' }, { status: 400 });
    }

    const resolvedProjPath = resolvePath(targetProjectPath);
    if (!fs.existsSync(resolvedProjPath) || !fs.statSync(resolvedProjPath).isDirectory()) {
      return NextResponse.json({ success: false, error: `目标项目目录 "${targetProjectPath}" 不存在。` }, { status: 400 });
    }

    const body = await request.json();
    const { skillName, active, isExtension: reqIsExtension } = body;

    if (!skillName) {
      return NextResponse.json({ success: false, error: '缺少技能/扩展名称。' }, { status: 400 });
    }

    const projectAgentsDir = path.join(resolvedProjPath, '.agents');
    const projectSkillsDir = path.join(projectAgentsDir, 'skills');
    const projectExtensionsDir = path.join(projectAgentsDir, 'extensions');

    const resolvedGlobalPath = resolvePath(globalStorePath);
    const globalSkillsDir = path.join(resolvedGlobalPath, 'skills');
    const globalExtensionsDir = path.join(resolvedGlobalPath, 'extensions');

    // Auto-detect if it is an extension
    let isExtension = reqIsExtension;
    if (isExtension === undefined) {
      isExtension = fs.existsSync(path.join(globalExtensionsDir, skillName));
    }

    if (isExtension) {
      const srcExtPath = path.join(globalExtensionsDir, skillName);
      const destExtPath = path.join(projectExtensionsDir, skillName);

      if (active) {
        // Enable Extension
        if (!fs.existsSync(srcExtPath)) {
          return NextResponse.json({ success: false, error: `全局扩展 "${skillName}" 未找到。` }, { status: 404 });
        }

        // Ensure directories exist
        if (!fs.existsSync(projectExtensionsDir)) {
          fs.mkdirSync(projectExtensionsDir, { recursive: true });
        }
        if (!fs.existsSync(projectSkillsDir)) {
          fs.mkdirSync(projectSkillsDir, { recursive: true });
        }

        // Clear existing extension folder in project
        if (fs.existsSync(destExtPath)) {
          fs.rmSync(destExtPath, { recursive: true, force: true });
        }

        // 1. Copy the extension folder
        fs.cpSync(srcExtPath, destExtPath, { recursive: true });

        // 2. Parse global extension to find all subskills, copy them, and merge MCP configs
        const parsedExt = parseExtensionDirectory(srcExtPath);
        const mcpConfigPath = path.join(projectAgentsDir, 'mcp_config.json');
        let mcpConfig = { mcpServers: {} };
        
        if (fs.existsSync(mcpConfigPath)) {
          try {
            mcpConfig = JSON.parse(fs.readFileSync(mcpConfigPath, 'utf-8'));
            if (!mcpConfig.mcpServers) mcpConfig.mcpServers = {};
          } catch (e) {
            console.error('Failed to parse existing mcp_config.json:', e);
          }
        }

        let mcpConfigChanged = false;

        for (const subSkill of parsedExt.subSkills) {
          const destSubSkillPath = path.join(projectSkillsDir, subSkill.name);
          const srcSubSkillPath = path.join(srcExtPath, 'skills', subSkill.name);

          // Clear existing subskill folder in project
          if (fs.existsSync(destSubSkillPath)) {
            fs.rmSync(destSubSkillPath, { recursive: true, force: true });
          }

          // Copy subskill folder
          fs.cpSync(srcSubSkillPath, destSubSkillPath, { recursive: true });

          // Merge MCP config if declared
          if (subSkill.manifest?.mcp) {
            mcpConfig.mcpServers[subSkill.name] = subSkill.manifest.mcp;
            mcpConfigChanged = true;
          }
        }

        if (mcpConfigChanged) {
          fs.writeFileSync(mcpConfigPath, JSON.stringify(mcpConfig, null, 2), 'utf-8');
        }

        return NextResponse.json({ success: true, message: `扩展 "${skillName}" 及其子技能已成功启用并复制到目标项目。` });
      } else {
        // Disable Extension
        // 1. Parse global extension directory to find subskills, then delete them from the project
        if (fs.existsSync(srcExtPath)) {
          const parsedExt = parseExtensionDirectory(srcExtPath);
          for (const subSkill of parsedExt.subSkills) {
            const projectSubSkillPath = path.join(projectSkillsDir, subSkill.name);
            if (fs.existsSync(projectSubSkillPath)) {
              fs.rmSync(projectSubSkillPath, { recursive: true, force: true });
            }
          }
        }

        // 2. Delete the extension folder from the project
        if (fs.existsSync(destExtPath)) {
          fs.rmSync(destExtPath, { recursive: true, force: true });
        }

        // 3. Remove corresponding MCP configs
        const mcpConfigPath = path.join(projectAgentsDir, 'mcp_config.json');
        if (fs.existsSync(mcpConfigPath) && fs.existsSync(srcExtPath)) {
          try {
            const mcpConfig = JSON.parse(fs.readFileSync(mcpConfigPath, 'utf-8'));
            if (mcpConfig.mcpServers) {
              const parsedExt = parseExtensionDirectory(srcExtPath);
              let changed = false;
              for (const subSkill of parsedExt.subSkills) {
                if (mcpConfig.mcpServers[subSkill.name]) {
                  delete mcpConfig.mcpServers[subSkill.name];
                  changed = true;
                }
              }
              if (changed) {
                fs.writeFileSync(mcpConfigPath, JSON.stringify(mcpConfig, null, 2), 'utf-8');
              }
            }
          } catch (e) {
            console.error('Failed to clean up project mcp_config.json on extension disable:', e);
          }
        }

        return NextResponse.json({ success: true, message: `扩展 "${skillName}" 及其子技能已从目标项目中移除。` });
      }
    } else {
      // Toggle Standalone Skill (same as original logic)
      const destSkillPath = path.join(projectSkillsDir, skillName);
      const srcSkillPath = path.join(globalSkillsDir, skillName);

      if (active) {
        if (!fs.existsSync(srcSkillPath)) {
          return NextResponse.json({ success: false, error: `全局技能 "${skillName}" 未找到。` }, { status: 404 });
        }

        if (!fs.existsSync(projectSkillsDir)) {
          fs.mkdirSync(projectSkillsDir, { recursive: true });
        }

        if (fs.existsSync(destSkillPath)) {
          fs.rmSync(destSkillPath, { recursive: true, force: true });
        }

        fs.cpSync(srcSkillPath, destSkillPath, { recursive: true });

        const skillMdPath = path.join(srcSkillPath, 'SKILL.md');
        if (fs.existsSync(skillMdPath)) {
          try {
            const { manifest } = parseSkillFile(skillMdPath);
            if (manifest.mcp) {
              const mcpConfigPath = path.join(projectAgentsDir, 'mcp_config.json');
              let mcpConfig = { mcpServers: {} };
              if (fs.existsSync(mcpConfigPath)) {
                try {
                  mcpConfig = JSON.parse(fs.readFileSync(mcpConfigPath, 'utf-8'));
                  if (!mcpConfig.mcpServers) mcpConfig.mcpServers = {};
                } catch (e) {
                  console.error('Failed to parse existing mcp_config.json:', e);
                }
              }
              mcpConfig.mcpServers[skillName] = manifest.mcp;
              fs.writeFileSync(mcpConfigPath, JSON.stringify(mcpConfig, null, 2), 'utf-8');
            }
          } catch (manifestErr) {
            console.error(`Failed to parse SKILL.md for MCP merging:`, manifestErr);
          }
        }
        return NextResponse.json({ success: true, message: `技能 "${skillName}" 已成功复制到目标项目。` });
      } else {
        if (fs.existsSync(destSkillPath)) {
          fs.rmSync(destSkillPath, { recursive: true, force: true });
        }

        const mcpConfigPath = path.join(projectAgentsDir, 'mcp_config.json');
        if (fs.existsSync(mcpConfigPath)) {
          try {
            const mcpConfig = JSON.parse(fs.readFileSync(mcpConfigPath, 'utf-8'));
            if (mcpConfig.mcpServers && mcpConfig.mcpServers[skillName]) {
              delete mcpConfig.mcpServers[skillName];
              fs.writeFileSync(mcpConfigPath, JSON.stringify(mcpConfig, null, 2), 'utf-8');
            }
          } catch (e) {
            console.error('Failed to update project mcp_config.json:', e);
          }
        }
        return NextResponse.json({ success: true, message: `技能 "${skillName}" 已从目标项目中移除。` });
      }
    }
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
