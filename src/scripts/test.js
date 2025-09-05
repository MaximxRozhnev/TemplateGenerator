import fs from 'fs'
import path from 'path'

// Папка с системными шрифтами Windows
const fontsDir = 'C:\\Windows\\Fonts'

// Папка назначения
const outputDir = path.resolve('./public/fonts')
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true })

// Популярные системные шрифты Windows
const popularFonts = [
	'Arial',
	'Calibri',
	'Cambria',
	'Candara',
	'Comic Sans MS',
	'Consolas',
	'Courier New',
	'Georgia',
	'Impact',
	'Lucida Console',
	'Lucida Sans Unicode',
	'Palatino Linotype',
	'Segoe UI',
	'Tahoma',
	'Times New Roman',
	'Trebuchet MS',
	'Verdana',
]

// Поиск файлов шрифтов по стилям
function findFontFiles(fontName) {
	const styles = { 400: null, 700: null, '400i': null, '700i': null }
	const files = fs.readdirSync(fontsDir)

	files.forEach(file => {
		const lower = file.toLowerCase()
		if (!lower.endsWith('.ttf') && !lower.endsWith('.otf')) return

		const name = fontName.toLowerCase().replace(/\s+/g, '')
		if (!lower.includes(name)) return

		const isBold =
			lower.includes('bold') ||
			lower.includes('bd') || // часто сокращают Bold → Bd
			lower.includes('demi') // иногда Demibold
		const isItalic =
			lower.includes('italic') ||
			lower.includes('oblique') ||
			lower.includes('i')

		if (isBold && isItalic) styles['700i'] = file
		else if (isBold) styles['700'] = file
		else if (isItalic) styles['400i'] = file
		else styles['400'] = file
	})

	return styles
}

// Копирование файлов
function copyFontStyles(fontName) {
	const styles = findFontFiles(fontName)

	for (const [style, fileName] of Object.entries(styles)) {
		if (fileName) {
			const ext = path.extname(fileName)
			const destName = `${fontName}-${style}${ext}` // убрали лишний i
			const destPath = path.join(outputDir, destName)
			fs.copyFileSync(path.join(fontsDir, fileName), destPath)
			console.log(`Скопирован: ${destPath}`)
		}
	}
}

// Копируем все популярные шрифты
popularFonts.forEach(font => copyFontStyles(font))
