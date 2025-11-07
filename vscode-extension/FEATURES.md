# QAgents Helper - Complete Feature Guide

## 🎯 Overview

The QAgents Helper extension provides a comprehensive development environment for the QAgents project, integrating commands, snippets, validation, and automation directly into VS Code.

---

## 📋 Commands Reference

Access all commands via Command Palette (`Ctrl+Shift+P`) → Type "QAgents"

### 1. Validate Agent Configuration
**Command**: `QAgents: Validate Agent Configuration`

**What it does**:
- Parses agent.toml or agent.yaml files
- Validates required fields (name, description, version)
- Shows detailed error messages for invalid configurations
- Confirms when configuration is valid

**Usage**:
- Open an agent.toml or agent.yaml file
- Run the command or right-click → "QAgents: Validate Agent Configuration"
- Auto-runs on save (if enabled in settings)

**Example Output**:
```
✅ Agent configuration is valid: code-review
```

---

### 2. Create New Agent
**Command**: `QAgents: Create New Agent`

**What it does**:
- Interactive wizard to create new agents
- Generates agent directory structure
- Creates configuration file (TOML or YAML)
- Creates README.md template
- Opens the new agent for editing

**Workflow**:
1. Enter agent name (e.g., "my-awesome-agent")
2. Choose format (TOML or YAML)
3. Extension creates:
   ```
   agents/my-awesome-agent/
   ├── agent.toml (or agent.yaml)
   └── README.md
   ```

**Generated Template** (TOML):
```toml
name = "my-awesome-agent"
description = "Description of my-awesome-agent agent"
version = "1.0.0"
author = "Your Name"

[triggers]
events = ["pull_request", "push"]

[configuration]
enabled = true

[permissions]
contents = "read"
pull-requests = "write"
```

---

### 3. Start Backend Server
**Command**: `QAgents: Start Backend Server`

**What it does**:
- Opens integrated terminal
- Navigates to `standalone/backend`
- Runs `python app.py`
- Starts Flask development server

**Terminal Output**:
```bash
cd standalone/backend && python app.py
 * Running on http://127.0.0.1:5000
```

---

### 4. Start Frontend Server
**Command**: `QAgents: Start Frontend Server`

**What it does**:
- Opens integrated terminal
- Navigates to `standalone/frontend`
- Runs `npm start`
- Starts React development server

**Terminal Output**:
```bash
cd standalone/frontend && npm start
Compiled successfully!
Local: http://localhost:3000
```

---

### 5. Run Tests
**Command**: `QAgents: Run Tests`

**What it does**:
- Shows test suite picker
- Runs selected tests in integrated terminal

**Options**:
- **All Tests** - Runs backend, frontend, and runtime tests
- **Backend Tests** - Runs pytest in backend directory
- **Frontend Tests** - Runs npm test in frontend directory
- **Runtime Tests** - Runs npm test in runtime-files directory

**Example**:
```bash
# Backend Tests
cd standalone/backend && pytest
======================== test session starts ========================
collected 42 items
```

---

### 6. Deploy to Staging
**Command**: `QAgents: Deploy to Staging`

**What it does**:
- Shows confirmation dialog
- Triggers GitHub Actions workflow
- Deploys to staging environment

**Requirements**:
- GitHub CLI (`gh`) installed and authenticated
- Proper repository permissions

**Command Executed**:
```bash
gh workflow run deploy.yml -f target_environment=staging
```

---

### 7. Deploy to Production
**Command**: `QAgents: Deploy to Production`

**What it does**:
- Shows warning confirmation dialog
- Triggers GitHub Actions workflow
- Deploys to production environment

**⚠️ Warning**: Production deployments require approval

**Command Executed**:
```bash
gh workflow run deploy.yml -f target_environment=production
```

---

### 8. Enrich Agent Registry
**Command**: `QAgents: Enrich Agent Registry`

**What it does**:
- Opens integrated terminal
- Navigates to `standalone/runtime-files`
- Runs agent enrichment script
- Updates agent registry with metadata

**Command Executed**:
```bash
cd standalone/runtime-files && node enrich-now.mjs
```

---

### 9. Generate from Mindmap
**Command**: `QAgents: Generate Agents from Mindmap`

**What it does**:
- Opens integrated terminal
- Runs mindmap generation script
- Creates agents from mindmap definitions

**Command Executed**:
```bash
cd standalone/runtime-files && node generate_agents_from_mindmaps.mjs
```

---

### 10. View Recent Logs
**Command**: `QAgents: View Recent Logs`

**What it does**:
- Scans `standalone/logs` directory
- Shows 10 most recent log files
- Opens selected log in editor

**Log Types**:
- `agents_build_*.json` - Agent build logs
- `agents_validation_*.json` - Validation logs
- `forensic_*.json` - Forensic analysis logs
- `deploy_plan_*.json` - Deployment logs

---

## 📝 Code Snippets

### TOML Snippets

#### `agent-config`
Creates complete agent configuration:
```toml
name = "agent-name"
description = "Agent description"
version = "1.0.0"
author = "Your Name"

[triggers]
events = ["pull_request", "push"]

[configuration]
enabled = true

[permissions]
contents = "read"
pull-requests = "write"
```

#### `agent-trigger`
Adds trigger configuration:
```toml
[triggers]
events = ["pull_request"]
branches = ["main", "develop"]
```

---

### YAML Snippets

#### `agent-config`
Creates complete agent configuration:
```yaml
name: agent-name
description: Agent description
version: 1.0.0
author: Your Name

triggers:
  events:
    - pull_request
    - push

configuration:
  enabled: true

permissions:
  contents: read
  pull-requests: write
```

---

### Python Snippets

#### `qagents-route`
Creates Flask route:
```python
@app.route('/endpoint', methods=['GET'])
def function_name():
    """Description"""
    try:
        # Implementation
        return jsonify({'status': 'success'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
```

#### `qagents-handler`
Creates agent handler class:
```python
class AgentNameHandler:
    """Handler description"""
    
    def __init__(self):
        self.logger = logging.getLogger(__name__)
    
    def process(self, data: dict) -> dict:
        """Process agent request"""
        try:
            # Implementation
            return {'status': 'success', 'result': None}
        except Exception as e:
            self.logger.error(f'Error: {e}')
            return {'status': 'error', 'message': str(e)}
```

---

### TypeScript Snippets

#### `qagents-service`
Creates agent service class:
```typescript
export class AgentNameService {
  private logger = new Logger('AgentNameService');

  async execute(params: ParamsType): Promise<ResultType> {
    try {
      // Implementation
      return {} as ResultType;
    } catch (error) {
      this.logger.error('Error executing agent', error);
      throw error;
    }
  }
}
```

#### `qagents-repo`
Creates Prisma repository:
```typescript
export class EntityRepository {
  constructor(private prisma: PrismaClient) {}

  async findById(id: string): Promise<Entity | null> {
    return this.prisma.tableName.findUnique({
      where: { id }
    });
  }

  async create(data: CreateEntityDto): Promise<Entity> {
    return this.prisma.tableName.create({
      data
    });
  }
}
```

---

## ⚙️ Configuration Settings

Access via `File` → `Preferences` → `Settings` → Search "QAgents"

### `qagents.backendPort`
- **Type**: Number
- **Default**: 5000
- **Description**: Port for the Flask backend server

### `qagents.frontendPort`
- **Type**: Number
- **Default**: 3000
- **Description**: Port for the React frontend server

### `qagents.autoValidateAgents`
- **Type**: Boolean
- **Default**: true
- **Description**: Automatically validate agent configurations on save

### `qagents.showDeploymentNotifications`
- **Type**: Boolean
- **Default**: true
- **Description**: Show notifications for deployment status

**Example settings.json**:
```json
{
  "qagents.backendPort": 5000,
  "qagents.frontendPort": 3000,
  "qagents.autoValidateAgents": true,
  "qagents.showDeploymentNotifications": true
}
```

---

## 🎨 UI Elements

### Status Bar
- **Location**: Bottom left of VS Code
- **Icon**: 🚀 QAgents
- **Tooltip**: "QAgents Helper Extension"
- **Purpose**: Quick visual indicator that extension is active

### Context Menu
- **Location**: Right-click on agent.toml or agent.yaml files
- **Menu Item**: "QAgents: Validate Agent Configuration"
- **Purpose**: Quick access to validation

---

## 🔄 Automation Features

### Auto-Validation
When enabled, automatically validates agent files when you save them.

**Triggers on**:
- Saving `agent.toml` files
- Saving `agent.yaml` files

**Shows**:
- ✅ Success message if valid
- ❌ Error message with details if invalid

### File Detection
Extension automatically activates when workspace contains:
- `**/agent.toml` files
- `**/agent.yaml` files

---

## 🎯 Workflow Examples

### Creating a New Agent
1. `Ctrl+Shift+P` → "QAgents: Create New Agent"
2. Enter name: "security-scanner"
3. Choose: TOML
4. Edit generated configuration
5. Save (auto-validates)
6. Start coding!

### Running Full Stack
1. `Ctrl+Shift+P` → "QAgents: Start Backend Server"
2. `Ctrl+Shift+P` → "QAgents: Start Frontend Server"
3. Both services running in separate terminals
4. Start developing!

### Deploying Changes
1. Commit and push changes
2. `Ctrl+Shift+P` → "QAgents: Deploy to Staging"
3. Confirm deployment
4. Monitor in GitHub Actions
5. If successful: "QAgents: Deploy to Production"

---

## 💡 Tips & Tricks

### Keyboard Shortcuts
Assign custom shortcuts to frequently used commands:
1. `File` → `Preferences` → `Keyboard Shortcuts`
2. Search for "QAgents"
3. Click the `+` icon to add shortcut

**Suggested shortcuts**:
- `Ctrl+Alt+V` - Validate Agent
- `Ctrl+Alt+N` - Create New Agent
- `Ctrl+Alt+B` - Start Backend
- `Ctrl+Alt+F` - Start Frontend

### Snippet Usage
1. Start typing snippet prefix (e.g., `agent-config`)
2. Press `Tab` to expand
3. Use `Tab` to jump between placeholders
4. Fill in values

### Multi-Terminal Workflow
1. Start backend in Terminal 1
2. Start frontend in Terminal 2
3. Run tests in Terminal 3
4. Keep all running simultaneously

### Quick Validation
- Right-click agent file → Validate
- Or just save the file (auto-validates)

---

## 🔍 Troubleshooting

### Commands Not Appearing
**Solution**: Reload VS Code
- `Ctrl+Shift+P` → "Reload Window"

### Validation Not Working
**Check**:
- File is named `agent.toml` or `agent.yaml`
- File contains valid TOML/YAML syntax
- Auto-validation is enabled in settings

### Deployment Commands Fail
**Requirements**:
- GitHub CLI installed: `gh --version`
- Authenticated: `gh auth login`
- Proper repository access

### Snippets Not Showing
**Check**:
- Correct file type (TOML, YAML, Python, TypeScript)
- Start typing the prefix exactly
- IntelliSense is enabled

---

## 📊 Extension Statistics

- **Commands**: 10
- **Snippets**: 8
- **Languages**: 4 (TOML, YAML, Python, TypeScript)
- **Settings**: 4
- **File Size**: 21 KB
- **Activation Time**: < 100ms

---

## 🚀 Performance

- **Lightweight**: Only 21 KB
- **Fast Activation**: Activates only when needed
- **No Background Processes**: Runs commands on-demand
- **Low Memory**: Minimal memory footprint

---

**Enjoy using QAgents Helper! 🎉**