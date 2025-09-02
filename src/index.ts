#!/usr/bin/env bun

const downloadUrl = "https://proof.ovh.net/files/100Mb.dat";
const uploadUrl = "https://httpbin.org/post";

function startSpinner(text: string) {
  process.stdout.write(text);
  let interval = setInterval(() => process.stdout.write("."), 200);
  return {
    succeed: (msg: string) => {
      clearInterval(interval);
      process.stdout.write("\r" + msg + "\n");
    },
    fail: (msg: string) => {
      clearInterval(interval);
      process.stdout.write("\r" + msg + "\n");
    },
    start: (msg: string) => {
      clearInterval(interval);
      process.stdout.write("\r" + msg);
      interval = setInterval(() => process.stdout.write("."), 200);
    },
  };
}

async function measureDownload(): Promise<string> {
  const start = Date.now();
  const res = await fetch(downloadUrl);
  const data = await res.arrayBuffer();
  const end = Date.now();
  const duration = (end - start) / 1000;
  const mbps = (data.byteLength * 8) / (duration * 1_000_000);
  return mbps.toFixed(2);
}

async function measureUpload(): Promise<string> {
  const size = 1 * 1024 * 1024; // 1 MB
  const data = new Uint8Array(size).map(() => Math.floor(Math.random() * 256));
  const start = Date.now();
  await fetch(uploadUrl, {
    method: "POST",
    body: data,
  });
  const end = Date.now();
  const duration = (end - start) / 1000;
  const mbps = (data.byteLength * 8) / (duration * 1_000_000);
  return mbps.toFixed(2);
}

interface NetworkInfoResponse {
  query: string;
  isp: string;
  city: string;
  country: string;
}

async function getNetworkInfo() {
  const res = await fetch("http://ip-api.com/json/");
  const json = (await res.json()) as NetworkInfoResponse;
  return {
    ip: json.query,
    isp: json.isp,
    city: json.city,
    country: json.country,
  };
}

function printLine(label: string, value: string) {
  const labelWidth = 15;
  console.log(`${label.padEnd(labelWidth)}: ${value}`);
}

async function main() {
  const spinner = startSpinner("Measuring download speed");
  try {
    const downloadSpeed = await measureDownload();
    spinner.succeed(`Download speed: ${downloadSpeed} Mbps`);
    spinner.start("Measuring upload speed");
    const uploadSpeed = await measureUpload();
    spinner.succeed(`Upload speed: ${uploadSpeed} Mbps`);
    spinner.start("Fetching network info");
    const networkInfo = await getNetworkInfo();
    spinner.succeed("Network info fetched");
    console.log("\n=== Speed Test Results ===");
    printLine("Download Speed", `${downloadSpeed} Mbps`);
    printLine("Upload Speed", `${uploadSpeed} Mbps`);
    printLine("IP Address", networkInfo.ip);
    printLine("ISP", networkInfo.isp);
    printLine("Location", `${networkInfo.city}, ${networkInfo.country}`);
  } catch (error) {
    spinner.fail(`Error: ${(error as Error).message}`);
    process.exit(1);
  }
}

main();
