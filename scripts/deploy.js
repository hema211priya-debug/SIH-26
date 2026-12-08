import hre from "hardhat";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log("Deploying NyayaChain...");
  const NyayaChain = await hre.ethers.getContractFactory("NyayaChain");
  const nyayaChain = await NyayaChain.deploy();
  await nyayaChain.waitForDeployment();
  const address = await nyayaChain.getAddress();
  
  console.log(`NyayaChain deployed to: ${address}`);

  // Update backend .env
  const envPath = path.resolve(__dirname, '../../backend/.env');
  if (fs.existsSync(envPath)) {
    let envContent = fs.readFileSync(envPath, 'utf8');
    
    if (envContent.includes('CONTRACT_ADDRESS=')) {
      envContent = envContent.replace(/CONTRACT_ADDRESS=.*/, `CONTRACT_ADDRESS="${address}"`);
    } else {
      envContent += `\nCONTRACT_ADDRESS="${address}"`;
    }
    
    fs.writeFileSync(envPath, envContent);
    console.log(`Updated backend .env with CONTRACT_ADDRESS=${address}`);
  } else {
    console.warn("Could not find backend .env file to update.");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
