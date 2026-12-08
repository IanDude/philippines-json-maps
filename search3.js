import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import prettier from "prettier";
import inquirer from "inquirer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function inquirerPrompt(type = "select", name = "prompt", message = "Question", choices = null) {
  const answer = await inquirer.prompt({
    type,
    name,
    message,
    choices,
  });
  return answer;
}

function normalize(str) {
  if (typeof str !== "string") return "";

  return str
    .toLowerCase()
    .replace(/\b(city|of)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const { year } = await inquirerPrompt("select", "year", "Pick a Year:", ["2011", "2019", "2023"]);

const baseDir = path.join(__dirname, `${year}/geojson`);

console.log(baseDir);

const { scope } = await inquirerPrompt("select", "scope", "Pick a scope:", [
  "By Region",
  "By Province",
  "By Municipality",
]);

console.log(`Year selected: ${year}`);
switch (scope) {
  case "By Region":
    await lookUpByRegion(year);
    break;
  case "By Province":
    await lookUpByProvince(year);
    break;
  case "By Municipality":
    await lookUpByMunicipality(year);
    break;
  default:
    console.log("What the Heck?!");
    break;
}

// Helper functions to get property names based on year
function getPropName(year, field) {
  if (year === "2023") {
    const mapping = {
      adm1_en: "adm1_en",
      adm1_psgc: "adm1_psgc",
      adm2_en: "adm2_en",
      adm2_psgc: "adm2_psgc",
      adm3_en: "adm3_en",
      adm3_psgc: "adm3_psgc",
    };
    return mapping[field];
  } else {
    const mapping = {
      adm1_en: "ADM1_EN",
      adm1_psgc: "ADM1_PCODE",
      adm2_en: "ADM2_EN",
      adm2_psgc: "ADM2_PCODE",
      adm3_en: "ADM3_EN",
      adm3_psgc: "ADM3_PCODE",
    };
    return mapping[field];
  }
}

function getProperty(feature, year, field) {
  const props = feature?.properties;
  if (!props) return null;

  const propName = getPropName(year, field);
  return props[propName];
}

function getId(feature, year) {
  if (year === "2023") {
    return feature?.id;
  } else {
    return feature?.properties?.ADM3_PCODE || feature?.properties?.ADM2_PCODE || feature?.properties?.ADM1_PCODE;
  }
}

async function lookUpByRegion(year) {
  if (year === "2023") {
    await lookUpByRegion2023();
  } else if (year === "2019") {
    await lookUpByRegion2019();
  } else {
    console.log("Year not supported for this operation yet");
  }
}

async function lookUpByRegion2023() {
  const { regionName } = await inquirerPrompt("input", "regionName", "Input region name: ");
  console.log();
  console.log("-".repeat(50));

  const region = searchByRegion2023(regionName);
  // console.log("Region Properties: ", Object.keys(region));
  console.log("Full region object: ", region);

  const provFilePath = findProvFile2023(baseDir, region.adm1_psgc);
  // if (!provFilePath) {
  //   console.log(`Province file not found for region.`)
  //   return;
  // }
  const provinces = extractProv(provFilePath, "2023");

  for (const province of provinces) {
    if (!province || !province.adm2_en) {
      console.log(`Null Data: ${province}`);
      continue;
    }
    const provinceName = province?.adm2_en;
    console.log(`Province Name: ${provinceName}`);
    console.log(`  adm2_psgc: ${province?.adm2_psgc}`);
    console.log(`  adm1_psgc: ${province?.adm1_psgc}`);
    const muniID = province.adm2_psgc;
    // console.log(`  Looking for muni files with ID: ${muniID}`);
    const muniFilePaths = findMuniFiles2023(muniID);
    // console.log(`  Found ${muniFilePaths.length} files`);
    // console.log("Full province:", JSON.stringify(province, null, 2));
    for (const muniFilePath of muniFilePaths) {
      const municities = extractMuni(muniFilePath, "2023");
      console.log(`Number of Municipalities: ${municities.length}`);
      const outputDir = path.join(__dirname, "json", regionName, provinceName);

      for (const municity of municities) {
        const municityName = municity?.properties?.adm3_en;
        const municityID = municity?.id;
        const cleanName = municityName.trim();
        const safeName = sanitizeFilename(cleanName);
        console.log(`Municipality Name: ${cleanName}`);
        console.log(`Municipality ID: ${municityID}`);
        console.log();

        if (!fs.existsSync(outputDir)) {
          fs.mkdirSync(outputDir, { recursive: true });
        }

        const outputFile = path.join(outputDir, `${safeName}.json`);
        const brgyDir = path.join(baseDir, "/municities/hires");
        const brgyFile = findBarangayFile2023(brgyDir, municityID);

        if (!brgyFile) {
          console.log(`${cleanName}: Barangay file not found.`);
          continue;
        }

        const barangays = extractBrgys(brgyFile, "2023");

        const result = {
          type: "FeatureCollection",
          features: [municity, ...barangays],
        };

        const stringifyResult = JSON.stringify(result);
        const formattedResult = await prettier.format(stringifyResult, {
          parser: "json",
          tabWidth: 2,
        });

        fs.writeFileSync(outputFile, formattedResult);
        console.log(`Number of Barangays: ${barangays.length}`);
        console.log("-".repeat(50));
        console.log();
      }
    }
  }
}

async function lookUpByRegion2019() {
  const { regionName } = await inquirerPrompt("input", "regionName", "Input region name: ");
  const { resolution } = await inquirerPrompt("select", "resolution", "Select resolution:", [
    "hires",
    "medres",
    "lowres",
  ]);
  console.log();
  console.log("-".repeat(50));

  const region = searchByRegion2019(regionName, resolution);
  if (!region) {
    console.log("Region not found");
    return;
  }

  const regionID = region.ADM1_PCODE;
  console.log(`Found region: ${region.ADM1_EN} (ID: ${regionID})`);

  // Now find province files - these are in the provinces folder
  const provDir = path.join(baseDir, `/provinces/${resolution}`);

  if (!fs.existsSync(provDir)) {
    console.log(`Provinces directory not found: ${provDir}`);
    return;
  }

  const files = fs.readdirSync(provDir);
  const provinceFiles = [];

  // Find all province files that contain features with matching region ID
  for (const file of files) {
    if (!file.endsWith(".json")) continue;

    const fullPath = path.join(provDir, file);
    const raw = fs.readFileSync(fullPath, "utf-8");
    const json = JSON.parse(raw);
    const features = json?.features ?? [];

    // Check if any feature in this file has the matching region ID
    for (const feature of features) {
      if (feature?.properties?.ADM1_PCODE === regionID) {
        provinceFiles.push(fullPath);
        break;
      }
    }
  }

  console.log(`Found ${provinceFiles.length} province files for region ${region.ADM1_EN}`);

  for (const provFilePath of provinceFiles) {
    const provinces = extractProv(provFilePath, "2019");

    for (const province of provinces) {
      // Skip if province doesn't belong to our region
      if (province.ADM1_PCODE !== regionID) continue;

      const provinceName = province?.ADM2_EN;
      console.log(`\nProvince Name: ${provinceName}`);
      const muniID = province.ADM2_PCODE;
      const muniFilePaths = findMuniFiles2019(muniID, resolution);

      for (const muniFilePath of muniFilePaths) {
        console.log(`Municipality file: ${muniFilePath}`);
        const municities = extractMuni(muniFilePath, "2019");
        console.log(`Raw municities count: ${municities.length}`);

        if (municities.length > 0) {
          console.log(`Sample municipality props:`, Object.keys(municities[0]?.properties || {})); // ADD THIS
        }

        console.log(`Number of Municipalities: ${municities.length}`);
        const outputDir = path.join(__dirname, "json", region.ADM1_EN, provinceName);
        console.log(`Output directory: ${outputDir}`); // ADD THIS

        for (const municity of municities) {
          const municityName = municity?.properties?.ADM3_EN;
          const municityID = municity?.properties?.ADM3_PCODE;
          if (!municityName || !municityID) continue;

          const cleanName = municityName.trim();
          const safeName = sanitizeFilename(cleanName);
          console.log(`Municipality Name: ${cleanName}`);
          console.log(`Municipality ID: ${municityID}`);
          console.log();

          if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
          }

          const outputFile = path.join(outputDir, `${safeName}.json`);
          const brgyDir = path.join(baseDir, `/barangays/${resolution}`);
          const brgyFile = findBarangayFile2019(brgyDir, municityID);

          if (!brgyFile) {
            console.log(`${cleanName}: Barangay file not found.`);
            continue;
          }

          const barangays = extractBrgys(brgyFile, "2019");

          const result = {
            type: "FeatureCollection",
            features: [municity, ...barangays],
          };

          const stringifyResult = JSON.stringify(result);
          const formattedResult = await prettier.format(stringifyResult, {
            parser: "json",
            tabWidth: 2,
          });

          fs.writeFileSync(outputFile, formattedResult);
          console.log(`Number of Barangays: ${barangays.length}`);
          console.log("-".repeat(50));
        }
      }
    }
  }

  console.log("\n✓ Processing complete!");
}

function searchByRegion2019(regionName, resolution) {
  const dir = path.join(baseDir, `/regions/${resolution}`);

  if (!fs.existsSync(dir)) {
    console.log(`Directory not found: ${dir}`);
    return null;
  }

  const files = fs.readdirSync(dir);

  for (const file of files) {
    if (!file.endsWith(".json")) continue;

    const fullPath = path.join(dir, file);
    const raw = fs.readFileSync(fullPath, "utf-8");
    const json = JSON.parse(raw);
    const features = json.features;

    if (features) {
      for (const feature of features) {
        const name = feature?.properties?.ADM1_EN;
        const normalizedInput = normalize(regionName);
        const normalizedName = normalize(name);

        // More precise matching
        // Check if the normalized name exactly matches or starts with the input
        if (
          normalizedName === normalizedInput ||
          normalizedName.startsWith(normalizedInput) ||
          (normalizedInput === "region i" && normalizedName === "region i")
        ) {
          console.log(`  ✓ Match found in file: ${file}`);
          return feature?.properties;
        }

        // Special handling for Roman numerals (I, II, III, etc.)
        const romanMatch = normalizedName.match(/region (\w+)$/);
        if (romanMatch && normalizedInput === `region ${romanMatch[1].toLowerCase()}`) {
          console.log(`  ✓ Roman numeral match found in file: ${file}`);
          return feature?.properties;
        }
      }
    }
  }

  console.log(`Region "${regionName}" not found.`);
  return null;
}

function searchByRegion2023(regionName) {
  const dir = path.join(baseDir, "/country/hires");
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      const result = searchByRegion2023(fullPath, regionName);
      if (result) return result;
    } else if (file.endsWith(".json")) {
      const raw = fs.readFileSync(fullPath, "utf-8");
      const json = JSON.parse(raw);

      const features = json.features;

      if (features) {
        for (const feature of features) {
          const name = feature?.properties?.adm1_en;

          if (!name) {
            continue;
          }

          if (normalize(name).includes(normalize(regionName))) {
            return feature?.properties;
          }
        }
      }
    }
  }
  return null;
}

function findProvFile2023(dir, regionID) {
  const provPath = path.join(dir, "regions/hires");
  console.log("Looking in:", provPath);

  if (!fs.existsSync(provPath)) {
    console.log("Directory not found:", provPath);
    return null;
  }

  const files = fs.readdirSync(provPath);
  console.log("Files found:", files);
  console.log("Looking for regionID:", regionID);

  for (const file of files) {
    if (!file.endsWith(".json")) continue;

    const fullPath = path.join(provPath, file);
    console.log("Checking file:", file);

    // Extract ID based on filename pattern
    let fileID = null;
    const match = file.match(/provdists-region-(\d+)\./);
    if (match) {
      fileID = match[1];
      console.log(`  Extracted ID: ${fileID}`);
    }

    if (fileID && fileID === String(regionID)) {
      console.log(`  ✓ MATCH found!`);
      return fullPath;
    }
  }

  console.log("No matching province file found");
  return null;
}

function findProvFile2019(dir, regionID, resolution) {
  const provPath = path.join(dir, `/provinces/${resolution}`);

  if (!fs.existsSync(provPath)) {
    return null;
  }

  const files = fs.readdirSync(provPath);

  for (const file of files) {
    if (file.endsWith(".json") && file.includes(regionID)) {
      return path.join(provPath, file);
    }
  }
  return null;
}

function extractProv(provPath, year) {
  const raw = fs.readFileSync(provPath, "utf-8");
  const json = JSON.parse(raw);

  const provinces = [];
  const features = json?.features ?? [];

  if (features) {
    for (const feature of features) {
      if (year === "2023") {
        provinces.push(feature?.properties);
      } else {
        provinces.push(feature?.properties);
      }
    }
  }
  return provinces;
}

function findMuniFiles2023(provID) {
  const muniDir = path.join(baseDir, "/provdists/hires");

  if (!fs.existsSync(muniDir)) {
    console.log("Municipality directory not found:", muniDir);
    return [];
  }

  const files = fs.readdirSync(muniDir);
  const muniPaths = [];

  for (const file of files) {
    if (!file.endsWith(".json")) continue;

    const fullPath = path.join(muniDir, file);

    // Extract ID using regex - matches pattern: municities-provdist-{ID}.0.1.json
    const match = file.match(/municities-provdist-(\d+)\./);

    if (match) {
      const fileID = match[1];
      if (fileID === String(provID)) {
        // console.log(`  ✓ Found matching municipality file: ${file}`);
        muniPaths.push(fullPath);
      }
    }
  }

  console.log(`Found ${muniPaths.length} municipality files for provID ${provID}`);
  return muniPaths;
}

function findMuniFiles2019(provID, resolution) {
  const muniDir = path.join(baseDir, `/municities/${resolution}`);

  if (!fs.existsSync(muniDir)) {
    return [];
  }

  const files = fs.readdirSync(muniDir);
  const muniPaths = [];

  for (const file of files) {
    if (file.endsWith(".json") && file.toLowerCase().includes(provID.toLowerCase())) {
      muniPaths.push(path.join(muniDir, file));
    }
  }
  return muniPaths;
}

function extractMuni(muniPath, year) {
  // console.log(`extractMuni reading: ${muniPath}`);
  // console.log(muniPath);
  const raw = fs.readFileSync(muniPath, "utf-8");
  const json = JSON.parse(raw);
  const features = json?.features ?? [];
  // console.log(`Found ${features.length} municities in municipality file`);
  const municities = [];

  if (features) {
    for (const feature of features) {
      municities.push(feature);
    }
  }
  return municities;
}

function findBarangayFile2023(dir, munID) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      const result = findBarangayFile2023(fullPath, munID);
      if (result) return result;
    } else if (file.endsWith(".json") && file.includes(munID)) {
      return fullPath;
    }
  }
  return null;
}

function findBarangayFile2019(dir, munID) {
  if (!fs.existsSync(dir)) {
    return null;
  }

  const files = fs.readdirSync(dir);

  for (const file of files) {
    if (file.endsWith(".json") && file.toLowerCase().includes(munID.toLowerCase())) {
      return path.join(dir, file);
    }
  }
  return null;
}

function extractBrgys(brgyPath, year) {
  const raw = fs.readFileSync(brgyPath, "utf-8");
  const json = JSON.parse(raw);
  const features = json?.features;

  const brgys = [];

  if (features) {
    for (const feature of features) {
      brgys.push(feature);
    }
  }
  return brgys;
}

function searchMunicipalities(muniName, year, resolution = "hires") {
  let muniDir;

  if (year === "2023") {
    muniDir = path.join(baseDir, "/provdists/hires");
  } else {
    muniDir = path.join(baseDir, `/municities/${resolution}`);
  }

  if (!fs.existsSync(muniDir)) return [];

  const files = fs.readdirSync(muniDir);
  const matches = [];

  for (const file of files) {
    if (!file.endsWith(".json")) continue;

    const fullPath = path.join(muniDir, file);
    const raw = fs.readFileSync(fullPath, "utf-8");
    const json = JSON.parse(raw);

    const features = json?.features ?? [];

    for (const feature of features) {
      const name = year === "2023" ? feature?.properties?.adm3_en : feature?.properties?.ADM3_EN;

      if (!name) continue;

      if (normalize(name).includes(normalize(muniName))) {
        matches.push({
          name,
          provinceID: year === "2023" ? feature?.properties?.adm2_psgc : feature?.properties?.ADM2_PCODE,
          regionID: year === "2023" ? feature?.properties?.adm1_psgc : feature?.properties?.ADM1_PCODE,
          id: year === "2023" ? feature?.id : feature?.properties?.ADM3_PCODE,
          feature,
        });
      }
    }
  }

  return matches;
}

async function lookUpByMunicipality(year) {
  if (year === "2023") {
    await lookUpByMunicipality2023();
  } else if (year === "2019") {
    await lookUpByMunicipality2019();
  } else {
    console.log("Year not supported for this operation yet");
  }
}

async function lookUpByMunicipality2023() {
  const { muniName } = await inquirerPrompt("input", "muniName", "Input municipality name:");
  const matches = searchMunicipalities(muniName, "2023");

  if (matches.length === 0) {
    console.log("No matches found.");
    return;
  }

  let selected;

  if (matches.length > 1) {
    const choices = matches.map((m, index) => {
      const provinceName = getProvinceName2023(m.provinceID);
      const regionName = getRegionName2023(m.regionID);

      return {
        name: `${m.name} (${provinceName}, ${regionName})`,
        value: index,
      };
    });

    const { picked } = await inquirerPrompt("select", "picked", "Multiple matches found. Select one:", choices);
    selected = matches[picked];
  } else {
    selected = matches[0];
  }

  const municity = selected.feature;
  const municityID = selected.id;
  const municityName = selected.name;

  console.log(`\nSelected: ${municityName}`);

  const brgyDir = path.join(baseDir, "/municities/hires");
  const brgyFile = findBarangayFile2023(brgyDir, municityID);

  if (!brgyFile) {
    console.log("Barangay file not found.");
    return;
  }

  const barangays = extractBrgys(brgyFile, "2023");
  const resultGeoJSON = {
    type: "FeatureCollection",
    features: [municity, ...barangays],
  };

  const formatted = await prettier.format(JSON.stringify(resultGeoJSON), { parser: "json", tabWidth: 2 });

  const safeName = sanitizeFilename(municityName);
  const outputDir = path.join(__dirname, "json", "municipalities");

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputFile = path.join(outputDir, `${safeName}.json`);
  fs.writeFileSync(outputFile, formatted);

  console.log(`Saved to ${outputFile}`);
}

async function lookUpByMunicipality2019() {
  const { muniName } = await inquirerPrompt("input", "muniName", "Input municipality name:");
  const { resolution } = await inquirerPrompt("select", "resolution", "Select resolution:", [
    "hires",
    "medres",
    "lowres",
  ]);

  const matches = searchMunicipalities(muniName, "2019", resolution);

  if (matches.length === 0) {
    console.log("No matches found.");
    return;
  }

  let selected;

  if (matches.length > 1) {
    const choices = matches.map((m, index) => {
      const provinceName = getProvinceName2019(m.provinceID, resolution);
      const regionName = getRegionName2019(m.regionID, resolution);

      return {
        name: `${m.name} (${provinceName}, ${regionName})`,
        value: index,
      };
    });

    const { picked } = await inquirerPrompt("select", "picked", "Multiple matches found. Select one:", choices);
    selected = matches[picked];
  } else {
    selected = matches[0];
  }

  const municity = selected.feature;
  const municityID = selected.id;
  const municityName = selected.name;

  console.log(`\nSelected: ${municityName}`);

  const brgyDir = path.join(baseDir, `/barangays/${resolution}`);
  const brgyFile = findBarangayFile2019(brgyDir, municityID);

  if (!brgyFile) {
    console.log("Barangay file not found.");
    return;
  }

  const barangays = extractBrgys(brgyFile, "2019");
  const resultGeoJSON = {
    type: "FeatureCollection",
    features: [municity, ...barangays],
  };

  const formatted = await prettier.format(JSON.stringify(resultGeoJSON), { parser: "json", tabWidth: 2 });

  const safeName = sanitizeFilename(municityName);
  const outputDir = path.join(__dirname, "json", "municipalities");

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputFile = path.join(outputDir, `${safeName}.json`);
  fs.writeFileSync(outputFile, formatted);
  console.log(`Number of Barangasy: ${barangays.length}`);
  console.log(`Saved to ${outputFile}`);
}

function getProvinceName2023(provID) {
  const dir = path.join(baseDir, "regions/hires");
  const files = fs.readdirSync(dir);

  for (const file of files) {
    if (!file.endsWith(".json")) continue;

    const fullPath = path.join(dir, file);
    const json = JSON.parse(fs.readFileSync(fullPath, "utf-8"));
    const features = json?.features ?? [];

    for (const feature of features) {
      const props = feature?.properties;
      if (props?.adm2_psgc === provID) {
        return props?.adm2_en;
      }
    }
  }
  return "Unknown Province";
}

function getProvinceName2019(provID, resolution) {
  const dir = path.join(baseDir, `/provinces/${resolution}`);

  if (!fs.existsSync(dir)) return "Unknown Province";

  const files = fs.readdirSync(dir);

  for (const file of files) {
    if (!file.endsWith(".json")) continue;

    const fullPath = path.join(dir, file);
    const json = JSON.parse(fs.readFileSync(fullPath, "utf-8"));
    const features = json?.features ?? [];

    for (const feature of features) {
      const props = feature?.properties;
      if (props?.ADM2_PCODE === provID) {
        return props?.ADM2_EN;
      }
    }
  }
  return "Unknown Province";
}

function getRegionName2023(regionID) {
  const dir = path.join(baseDir, "/country/hires");
  const files = fs.readdirSync(dir);

  for (const file of files) {
    if (!file.endsWith(".json")) continue;

    const fullPath = path.join(dir, file);
    const json = JSON.parse(fs.readFileSync(fullPath, "utf-8"));
    const features = json?.features ?? [];

    for (const feature of features) {
      if (feature?.properties?.adm1_psgc === regionID) {
        return feature?.properties?.adm1_en;
      }
    }
  }
  return "Unknown Region";
}

function getRegionName2019(regionID, resolution) {
  const dir = path.join(baseDir, `/country/${resolution}`);

  if (!fs.existsSync(dir)) return "Unknown Region";

  const files = fs.readdirSync(dir);

  for (const file of files) {
    if (!file.endsWith(".json")) continue;

    const fullPath = path.join(dir, file);
    const json = JSON.parse(fs.readFileSync(fullPath, "utf-8"));
    const features = json?.features ?? [];

    for (const feature of features) {
      if (feature?.properties?.ADM1_PCODE === regionID) {
        return feature?.properties?.ADM1_EN;
      }
    }
  }
  return "Unknown Region";
}

function searchProvinces(provName, year, resolution = "hires") {
  let dir;

  if (year === "2023") {
    dir = path.join(baseDir, "regions/hires");
  } else {
    dir = path.join(baseDir, `/provinces/${resolution}`);
  }

  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir);
  const matches = [];

  for (const file of files) {
    if (!file.endsWith(".json")) continue;

    const fullPath = path.join(dir, file);
    const json = JSON.parse(fs.readFileSync(fullPath, "utf-8"));
    const features = json?.features ?? [];

    for (const feature of features) {
      const name = year === "2023" ? feature?.properties?.adm2_en : feature?.properties?.ADM2_EN;

      if (!name) continue;

      if (normalize(name).includes(normalize(provName))) {
        matches.push({
          name,
          provinceID: year === "2023" ? feature?.properties?.adm2_psgc : feature?.properties?.ADM2_PCODE,
          regionID: year === "2023" ? feature?.properties?.adm1_psgc : feature?.properties?.ADM1_PCODE,
          feature,
        });
      }
    }
  }

  return matches;
}

async function lookUpByProvince(year) {
  if (year === "2023") {
    await lookUpByProvince2023();
  } else if (year === "2019") {
    await lookUpByProvince2019();
  } else {
    console.log("Year not supported for this operation yet");
  }
}

async function lookUpByProvince2023() {
  const { provName } = await inquirerPrompt("input", "provName", "Input province name:");
  const matches = searchProvinces(provName, "2023");

  if (matches.length === 0) {
    console.log("No matches found.");
    return;
  }

  let selected;

  if (matches.length > 1) {
    const choices = matches.map((m, index) => {
      const regionName = getRegionName2023(m.regionID);
      return {
        name: `${m.name} (${regionName})`,
        value: index,
      };
    });

    const { picked } = await inquirerPrompt("select", "picked", "Multiple matches found. Select one:", choices);
    selected = matches[picked];
  } else {
    selected = matches[0];
  }

  const provinceID = selected.provinceID;
  const provinceName = selected.name;

  console.log(`\nSelected Province: ${provinceName}`);

  const muniFiles = findMuniFiles2023(provinceID);
  const allMunicipalities = [];

  for (const file of muniFiles) {
    const munis = extractMuni(file, "2023");
    allMunicipalities.push(...munis);
  }

  console.log(`Total Municipalities: ${allMunicipalities.length}`);
  const outputDir = path.join(__dirname, "json", "provinces", provinceName);

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  for (const municity of allMunicipalities) {
    const name = municity?.properties?.adm3_en;
    const id = municity?.id;

    if (!name || !id) continue;

    const safeName = sanitizeFilename(name);

    const brgyDir = path.join(baseDir, "municities/hires");
    const brgyFile = findBarangayFile2023(brgyDir, id);

    if (!brgyFile) continue;

    const barangays = extractBrgys(brgyFile, "2023");

    const result = {
      type: "FeatureCollection",
      features: [municity, ...barangays],
    };

    const formatted = await prettier.format(JSON.stringify(result), {
      parser: "json",
      tabWidth: 2,
    });

    fs.writeFileSync(path.join(outputDir, `${safeName}.json`), formatted);
  }

  console.log(`Saved province data to ${outputDir}`);
}

async function lookUpByProvince2019() {
  const { provName } = await inquirerPrompt("input", "provName", "Input province name:");
  const { resolution } = await inquirerPrompt("select", "resolution", "Select resolution:", [
    "hires",
    "medres",
    "lowres",
  ]);

  const matches = searchProvinces(provName, "2019", resolution);

  if (matches.length === 0) {
    console.log("No matches found.");
    return;
  }

  let selected;

  if (matches.length > 1) {
    const choices = matches.map((m, index) => {
      const regionName = getRegionName2019(m.regionID, resolution);
      return {
        name: `${m.name} (${regionName})`,
        value: index,
      };
    });

    const { picked } = await inquirerPrompt("select", "picked", "Multiple matches found. Select one:", choices);
    selected = matches[picked];
  } else {
    selected = matches[0];
  }

  const provinceID = selected.provinceID;
  const provinceName = selected.name;

  console.log(`\nSelected Province: ${provinceName}`);

  const muniFiles = findMuniFiles2019(provinceID, resolution);
  const allMunicipalities = [];

  for (const file of muniFiles) {
    const munis = extractMuni(file, "2019");
    allMunicipalities.push(...munis);
  }

  console.log(`Total Municipalities: ${allMunicipalities.length}`);
  const outputDir = path.join(__dirname, "json", "provinces", provinceName);

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  for (const municity of allMunicipalities) {
    const name = municity?.properties?.ADM3_EN;
    const id = municity?.properties?.ADM3_PCODE;

    if (!name || !id) continue;

    const safeName = sanitizeFilename(name);

    const brgyDir = path.join(baseDir, `/barangays/${resolution}`);
    const brgyFile = findBarangayFile2019(brgyDir, id);

    if (!brgyFile) continue;

    const barangays = extractBrgys(brgyFile, "2019");

    const result = {
      type: "FeatureCollection",
      features: [municity, ...barangays],
    };

    const formatted = await prettier.format(JSON.stringify(result), {
      parser: "json",
      tabWidth: 2,
    });

    fs.writeFileSync(path.join(outputDir, `${safeName}.json`), formatted);
  }

  console.log(`Saved province data to ${outputDir}`);
}
function sanitizeFilename(name) {
  return name
    .toLowerCase()
    .replace(/[\/\\:*?"<>|]/g, "_") // Replace invalid filename characters
    .replace(/\s+/g, "_") // Replace spaces with underscores
    .replace(/__+/g, "_") // Replace multiple underscores with single
    .replace(/^_+|_+$/g, ""); // Trim underscores from start/end
}
