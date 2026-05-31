const raw = process.env.JWT_SECRET;

if (!raw) {
  throw new Error(
    'JWT_SECRET 环境变量未设置。\n' +
    '请在 api/.env 中添加: JWT_SECRET=<随机密钥>\n' +
    '生成随机密钥: openssl rand -hex 32'
  );
}

const JWT_SECRET: string = raw;

export { JWT_SECRET };