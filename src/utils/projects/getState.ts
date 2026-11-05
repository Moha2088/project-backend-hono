import type { State } from "../../routes/projects/types"

interface GetStateParams {
    start_date: Date
    end_date: Date
}

export function getState(params: GetStateParams): State {
    const { start_date, end_date } = params

    let state: State = "PENDING"

    const current_date = new Date()

    if (current_date < start_date) {
        state = "PENDING"
    }

    if (current_date < end_date) {
        state = "ACTIVE"
    }

    if (current_date > end_date) {
        state = "FINISHED"
    }

    return state
}
