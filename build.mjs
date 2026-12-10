// Generates themes/*.json and copies the referenced icons from a local Vanilla 3 pack.
// Usage: node build.mjs "<path to 'Vanilla 3 for Roblox Studio' folder>"
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const PALETTES = [
	{ id: "colourful", folder: "Colourful" },
	{ id: "mono", folder: "Mono" },
	{ id: "mono-blue", folder: "Mono Blue" },
	{ id: "mono-green", folder: "Mono Green" },
	{ id: "mono-purple", folder: "Mono Purple" },
	{ id: "mono-red", folder: "Mono Red" },
	{ id: "mono-yellow", folder: "Mono Yellow" },
];
const VARIANTS = [
	{ id: "dark", folder: "Dark", definitionSuffix: "" },
	{ id: "light", folder: "Light", definitionSuffix: "@light" },
];
// 16px icons at 200% scale: 32x32 images pixel-hinted for 16px display, sharp on HiDPI
const ICON_SIZE_FOLDER = join("16x", "200");
const ASSOCIATION_MAPS = ["fileExtensions", "fileNames", "folderNames"];

const packRoot = process.argv[2];
if (!packRoot || !existsSync(packRoot)) {
	console.error('Usage: node build.mjs "<path to Vanilla 3 pack folder>"');
	process.exit(1);
}

const mapping = JSON.parse(readFileSync("mapping.json", "utf8"));
const iconPaths = new Set([
	mapping.file,
	mapping.folder,
	...ASSOCIATION_MAPS.flatMap((mapName) => Object.values(mapping[mapName])),
]);

function sourceIconPath(palette, variant, iconPath) {
	const [category, name] = iconPath.split("/");
	return join(packRoot, palette.folder, variant.folder, "RobloxCustom", category, ICON_SIZE_FOLDER, `${name}.png`);
}

function associations(definitionSuffix) {
	const withSuffix = (map) =>
		Object.fromEntries(Object.entries(map).map(([key, iconPath]) => [key, iconPath + definitionSuffix]));
	const folderNames = withSuffix(mapping.folderNames);
	return {
		file: mapping.file + definitionSuffix,
		folder: mapping.folder + definitionSuffix,
		folderExpanded: mapping.folder + definitionSuffix,
		fileExtensions: withSuffix(mapping.fileExtensions),
		fileNames: withSuffix(mapping.fileNames),
		folderNames,
		folderNamesExpanded: folderNames,
	};
}

rmSync("icons", { recursive: true, force: true });
rmSync("themes", { recursive: true, force: true });
mkdirSync("themes");

const missingIcons = [];
for (const palette of PALETTES) {
	const iconDefinitions = {};
	for (const variant of VARIANTS) {
		for (const iconPath of iconPaths) {
			const source = sourceIconPath(palette, variant, iconPath);
			if (!existsSync(source)) {
				missingIcons.push(source);
				continue;
			}
			const relativeTarget = `icons/${palette.id}/${variant.id}/${iconPath}.png`;
			mkdirSync(dirname(relativeTarget), { recursive: true });
			copyFileSync(source, relativeTarget);
			iconDefinitions[iconPath + variant.definitionSuffix] = { iconPath: `../${relativeTarget}` };
		}
	}
	const theme = {
		hidesExplorerArrows: false,
		iconDefinitions,
		...associations(""),
		light: associations("@light"),
	};
	writeFileSync(`themes/${palette.id}.json`, JSON.stringify(theme, null, "\t"));
}

if (missingIcons.length > 0) {
	console.error(`Missing ${missingIcons.length} icon(s):\n${missingIcons.join("\n")}`);
	process.exit(1);
}
console.log(`Built ${PALETTES.length} themes with ${iconPaths.size} icons each.`);
