import { Action } from "@ngrx/store";

export const GET_QUESTION_ANSWER_LIST = 'GET_QUESTION_ANSWER_LIST';

export class GetQuestionAnswerListAction implements Action {
    readonly type = GET_QUESTION_ANSWER_LIST;

    constructor(public paylod: any){

    }
}

export type Actions = GetQuestionAnswerListAction;