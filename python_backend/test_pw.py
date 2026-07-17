import asyncio
from pathlib import Path
from app.services.playwright_service import PlaywrightService
import sys
import shutil

async def main():
    service = PlaywrightService()
    # Let's find any project in the workspace
    from app.config import app_config
    workspace_dir = app_config.workspace_directory
    print(f"Workspace: {workspace_dir}")
    
    project_dir = workspace_dir / "task-manager"
    print(f"Testing on project dir: {project_dir}")
    
    res = await service.run_playwright_tests("task-manager", project_dir)
    print("Result:")
    import pprint
    pprint.pprint(res)
    
    from app.services.project_runner_service import project_runner_service
    run_info = project_runner_service.runs.get("task-manager", {})
    print("Runner Status:", run_info.get("status"))
    print("Runner Logs:")
    print("".join(run_info.get("logs", [])))

if __name__ == "__main__":
    asyncio.run(main())
