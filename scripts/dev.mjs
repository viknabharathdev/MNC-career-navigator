import { spawn } from 'node:child_process';
const services = ['backend', 'frontend'].map(workspace =>
  spawn(process.execPath, [process.env.npm_execpath, 'run', 'dev', '--workspace', workspace], {
    stdio: 'inherit', detached: process.platform !== 'win32'
  })
);
let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  for (const service of services) {
    try {
      if (process.platform === 'win32') service.kill();
      else process.kill(-service.pid, 'SIGTERM');
    } catch (error) { if (error.code !== 'ESRCH') throw error; }
  }
  process.exitCode = code;
}
services.forEach(service => service.on('exit', code => stop(code ?? 1)));
process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
