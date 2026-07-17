import asyncio
from pathlib import Path
from app.services.playwright_service import PlaywrightService
from app.config import app_config

async def main():
    service = PlaywrightService()
    project_dir = app_config.get_project_dir('task-manager')
    print("Project dir:", project_dir)
    # Let's intercept _run_subprocess to print outputs
    original_run = service._run_subprocess
    async def debug_run(cmd, cwd, env):
        ok, output = await original_run(cmd, cwd, env)
        print("COMMAND:", cmd)
        print("OK:", ok)
        print("OUTPUT:", output)
        return ok, output
    service._run_subprocess = debug_run

    res = await service.run_playwright_tests('task-manager', project_dir)
    print("Result:", res)

if __name__ == '__main__':
    asyncio.run(main())
