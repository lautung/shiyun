const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const apiToken = process.env.CLOUDFLARE_API_TOKEN;
const projectName = "shiyun";
const productionBranch = "main";

if (!accountId || !apiToken) {
  console.error("缺少 CLOUDFLARE_ACCOUNT_ID 或 CLOUDFLARE_API_TOKEN。");
  process.exit(1);
}

const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/pages/projects/${projectName}`;
const headers = {
  Authorization: `Bearer ${apiToken}`,
  "Content-Type": "application/json",
};

async function readProject(response) {
  const body = await response.json();
  return response.ok ? body.result : body;
}

const existing = await fetch(endpoint, { headers });
const existingBody = await readProject(existing);

if (existing.ok) {
  console.log(`Cloudflare Pages 项目 ${projectName} 已存在，复用现有项目。`);
  if (existingBody.result?.subdomain) {
    console.log(`生产地址：https://${existingBody.result.subdomain}.pages.dev`);
  }
} else if (existing.status === 404) {
  const created = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/pages/projects`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({ name: projectName, production_branch: productionBranch }),
    },
  );
  const createdBody = await readProject(created);

  if (!created.ok) {
    console.error(`创建 Pages 项目失败：${JSON.stringify(createdBody.errors ?? createdBody)}`);
    process.exit(1);
  }

  console.log(`已创建 Cloudflare Pages 项目 ${projectName}，生产分支 ${productionBranch}。`);
  if (createdBody.result?.subdomain) {
    console.log(`生产地址：https://${createdBody.result.subdomain}.pages.dev`);
  }
} else {
  console.error(`读取 Pages 项目失败：${JSON.stringify(existingBody.errors ?? existingBody)}`);
  process.exit(1);
}
