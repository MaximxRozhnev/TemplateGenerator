export type TextElement = {
	id: string
	content: string
	fontFamily: string
	fontSize: number
	color: string
	fontWeight: string
	fontStyle: string
	textAlign: 'left' | 'center' | 'right' | 'justify'
	letterSpacing: number
	lineHeight: number
	textStrokeWidth?: number
	textStrokeColor?: string
	textShadow?: string
	x: number
	y: number
	width: number
}
