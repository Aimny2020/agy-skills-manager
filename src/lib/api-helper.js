import fs from 'fs';
import path from 'path';
import os from 'os';
import yaml from 'js-yaml';

// Resolve home directory shorthand (~) to absolute paths
export function resolvePath(inputPath) {
  if (!inputPath) return '';
  if (inputPath.startsWith('~')) {
    return path.join(os.homedir(), inputPath.slice(1));
  }
  return path.resolve(inputPath);
}

// Config file path in local filesystem
export function getConfigFilePath() {
  const agentDir = path.join(os.homedir(), '.my-agents');
  if (!fs.existsSync(agentDir)) {
    fs.mkdirSync(agentDir, { recursive: true });
  }
  return path.join(agentDir, 'manager_config.json');
}

// Get global config
export function getAppConfig() {
  const filePath = getConfigFilePath();
  const defaultStore = path.join(os.homedir(), '.my-agents');
  
  const defaultConfig = {
    globalStorePath: defaultStore,
    targetProjectPath: '',
    recentProjects: []
  };

  if (!fs.existsSync(filePath)) {
    // Ensure standard subdirectories are initialized in ~/.my-agents
    const skillsDir = path.join(defaultStore, 'skills');
    if (!fs.existsSync(skillsDir)) {
      fs.mkdirSync(skillsDir, { recursive: true });
    }
    const extensionsDir = path.join(defaultStore, 'extensions');
    if (!fs.existsSync(extensionsDir)) {
      fs.mkdirSync(extensionsDir, { recursive: true });
    }
    
    fs.writeFileSync(filePath, JSON.stringify(defaultConfig, null, 2), 'utf-8');
    return defaultConfig;
  }

  try {
    const data = fs.readFileSync(filePath, 'utf-8');
    const config = JSON.parse(data);
    
    // Ensure all standard fields exist
    return {
      globalStorePath: config.globalStorePath || defaultStore,
      targetProjectPath: config.targetProjectPath || '',
      recentProjects: config.recentProjects || []
    };
  } catch (err) {
    console.error('Error reading config file, using defaults:', err);
    return defaultConfig;
  }
}

// Save global config
export function saveAppConfig(newConfig) {
  const filePath = getConfigFilePath();
  const currentConfig = getAppConfig();
  
  const mergedConfig = {
    ...currentConfig,
    ...newConfig
  };

  // Resolve globalStorePath if updated
  if (mergedConfig.globalStorePath) {
    mergedConfig.globalStorePath = resolvePath(mergedConfig.globalStorePath);
    // Ensure skills and extensions directories exist in the global path
    const skillsDir = path.join(mergedConfig.globalStorePath, 'skills');
    if (!fs.existsSync(skillsDir)) {
      fs.mkdirSync(skillsDir, { recursive: true });
    }
    const extensionsDir = path.join(mergedConfig.globalStorePath, 'extensions');
    if (!fs.existsSync(extensionsDir)) {
      fs.mkdirSync(extensionsDir, { recursive: true });
    }
  }

  // Manage recent projects history
  if (mergedConfig.targetProjectPath) {
    const resolvedProj = resolvePath(mergedConfig.targetProjectPath);
    mergedConfig.targetProjectPath = resolvedProj;
    
    let recents = [resolvedProj, ...mergedConfig.recentProjects.map(resolvePath)];
    recents = recents.filter((val, index, self) => val && self.indexOf(val) === index);
    mergedConfig.recentProjects = recents.slice(0, 10);
  }

  fs.writeFileSync(filePath, JSON.stringify(mergedConfig, null, 2), 'utf-8');
  return mergedConfig;
}

// Helper to parse SKILL.md file containing Front Matter
export function parseSkillFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return {
      manifest: {
        name: path.basename(path.dirname(filePath)),
        description: '未找到 SKILL.md 文件。',
        category: '未分类',
        tags: [],
        tools: [],
        mcp: null
      },
      instructions: ''
    };
  }

  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const fmRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;
    const match = content.match(fmRegex);

    if (match) {
      const yamlContent = match[1];
      const markdownBody = match[2];
      const parsedYaml = yaml.load(yamlContent) || {};

      return {
        manifest: {
          name: parsedYaml.name || path.basename(path.dirname(filePath)),
          description: parsedYaml.description || '无描述',
          category: parsedYaml.category || '未分类',
          tags: parsedYaml.tags || [],
          tools: parsedYaml.tools || [],
          mcp: parsedYaml.mcp || null,
          ...parsedYaml
        },
        instructions: markdownBody
      };
    } else {
      // If there is no front matter, treat the whole file as instructions
      return {
        manifest: {
          name: path.basename(path.dirname(filePath)),
          description: '无描述（未包含 Front Matter 元数据）',
          category: '未分类',
          tags: [],
          tools: [],
          mcp: null
        },
        instructions: content
      };
    }
  } catch (err) {
    console.error(`Error parsing skill file at ${filePath}:`, err);
    return {
      manifest: {
        name: path.basename(path.dirname(filePath)),
        description: `解析失败: ${err.message}`,
        category: '未分类',
        tags: [],
        tools: [],
        mcp: null
      },
      instructions: ''
    };
  }
}

// Helper to stringify manifest and instructions to SKILL.md Front Matter format
export function stringifySkillFile(manifest, instructions = '') {
  try {
    const cleanManifest = {
      name: manifest.name || '',
      description: manifest.description || '',
      category: manifest.category || '未分类',
      tags: manifest.tags || [],
      tools: manifest.tools || [],
      mcp: manifest.mcp || null
    };

    const yamlContent = yaml.dump(cleanManifest, { indent: 2, lineWidth: -1 });
    return `---\n${yamlContent}---\n${instructions}`;
  } catch (err) {
    console.error('Error stringifying skill file:', err);
    return instructions;
  }
}

// Helper to parse an entire extension directory containing sub-skills
export function parseExtensionDirectory(extensionPath) {
  const extensionName = path.basename(extensionPath);
  let name = extensionName;
  let description = '项目扩展';
  let version = '1.0.0';
  let category = '扩展';
  let tags = ['extension'];

  // Try parsing gemini-extension.json if exists
  const extJsonPath = path.join(extensionPath, 'gemini-extension.json');
  if (fs.existsSync(extJsonPath)) {
    try {
      const extInfo = JSON.parse(fs.readFileSync(extJsonPath, 'utf-8'));
      name = extInfo.name || name;
      description = extInfo.description || description;
      version = extInfo.version || version;
    } catch (e) {
      console.error(`Error parsing gemini-extension.json in ${extensionPath}:`, e);
    }
  }

  // Scan skills/ directory
  const skillsDir = path.join(extensionPath, 'skills');
  const subSkills = [];
  if (fs.existsSync(skillsDir) && fs.statSync(skillsDir).isDirectory()) {
    const subDirs = fs.readdirSync(skillsDir, { withFileTypes: true })
      .filter(dirent => dirent.isDirectory())
      .map(dirent => dirent.name);

    for (const subDir of subDirs) {
      const skillMdPath = path.join(skillsDir, subDir, 'SKILL.md');
      if (fs.existsSync(skillMdPath)) {
        const { manifest, instructions } = parseSkillFile(skillMdPath);
        subSkills.push({
          name: subDir,
          manifest,
          instructions
        });
      }
    }
  }

  return {
    name: extensionName,
    manifest: {
      name,
      description,
      category,
      version,
      tags,
      skillsCount: subSkills.length
    },
    subSkills
  };
}
