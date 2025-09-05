import { createSlice } from '@reduxjs/toolkit'

interface TemplatesTriggerState {
	updatedAt: number
}

const initialState: TemplatesTriggerState = {
	updatedAt: Date.now(),
}

const templatesTriggerSlice = createSlice({
	name: 'templatesTrigger',
	initialState,
	reducers: {
		refreshTemplates(state) {
			state.updatedAt = Date.now()
		},
	},
})

export const { refreshTemplates } = templatesTriggerSlice.actions
export default templatesTriggerSlice.reducer
