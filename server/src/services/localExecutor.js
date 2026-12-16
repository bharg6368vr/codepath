// Executes user-submitted code locally via each language's toolchain.
// This exists so the Coding Workspace works out of the box with no
// external Judge0 service or API key required. If JUDGE0_API_URL is set,
// server/src/services/compilerService.js proxies there instead.
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const TIMEOUT_MS = 8000;

function resolveCommand(command, { platform = process.platform } = {}) {
  if (platform !== 'win32') return command;
  if (command === 'python3') return 'python';
  if (command === 'gcc') return 'gcc';
  if (command === 'g++') return 'g++';
  if (command === 'javac') return 'javac';
  if (command === 'java') return 'java';
  return command;
}

function run(cmd, args, { cwd, input }) {
  const executable = resolveCommand(cmd);
  return new Promise((resolve) => {
    const start = Date.now();
    const child = spawn(executable, args, { cwd });
    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      if (process.platform === 'win32') {
        try {
          execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' });
        } catch (_) {
          try { child.kill(); } catch (_) {}
        }
      } else {
        child.kill('SIGKILL');
      }
    }, TIMEOUT_MS);

    child.stdout.on('data', (d) => { stdout += d.toString(); });
    child.stderr.on('data', (d) => { stderr += d.toString(); });

    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({ stdout, stderr: stderr + err.message, time: Date.now() - start, timedOut: false });
    });

    child.on('close', () => {
      clearTimeout(timer);
      resolve({
        stdout,
        stderr: timedOut ? stderr + '\nProcess timed out.' : stderr,
        time: Date.now() - start,
        timedOut,
      });
    });

    if (input) {
      try {
        child.stdin.write(input);
      } catch (_) {}
    }
    try {
      child.stdin.end();
    } catch (_) {}
  });
}

async function execute(language, code, stdin) {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'codepath-'));
  const isWin = process.platform === 'win32';
  try {
    switch (language) {
      case 'python': {
        const file = path.join(workDir, 'main.py');
        fs.writeFileSync(file, code);
        return await run('python3', [file], { cwd: workDir, input: stdin });
      }
      case 'c': {
        const src = path.join(workDir, 'main.c');
        const binName = isWin ? 'main.exe' : 'main.out';
        const bin = path.join(workDir, binName);
        fs.writeFileSync(src, code);
        const compile = await run('gcc', [src, '-o', bin], { cwd: workDir });
        const binExists = fs.existsSync(bin) || (isWin && fs.existsSync(bin + '.exe'));
        if (compile.stderr && !binExists) return compile;
        const targetBin = fs.existsSync(bin) ? bin : bin + '.exe';
        return await run(targetBin, [], { cwd: workDir, input: stdin });
      }
      case 'cpp': {
        const src = path.join(workDir, 'main.cpp');
        const binName = isWin ? 'main.exe' : 'main.out';
        const bin = path.join(workDir, binName);
        fs.writeFileSync(src, code);
        const compile = await run('g++', [src, '-o', bin, '-std=c++17'], { cwd: workDir });
        const binExists = fs.existsSync(bin) || (isWin && fs.existsSync(bin + '.exe'));
        if (compile.stderr && !binExists) return compile;
        const targetBin = fs.existsSync(bin) ? bin : bin + '.exe';
        return await run(targetBin, [], { cwd: workDir, input: stdin });
      }
      case 'java': {
        // Robust class extraction: handles "public class Foo", "class Foo", or default to "Main"
        const classMatch = code.match(/(?:public\s+)?class\s+(\w+)/);
        const className = classMatch ? classMatch[1] : 'Main';
        const src = path.join(workDir, `${className}.java`);
        fs.writeFileSync(src, code);
        const compile = await run('javac', [src], { cwd: workDir });
        if (compile.stderr && !fs.existsSync(path.join(workDir, `${className}.class`))) return compile;
        return await run('java', ['-cp', workDir, className], { cwd: workDir, input: stdin });
      }
      default:
        return { stdout: '', stderr: `Unsupported language: ${language}`, time: 0 };
    }
  } finally {
    try {
      fs.rmSync(workDir, { recursive: true, force: true });
    } catch (_) {}
  }
}

module.exports = { execute, resolveCommand };
