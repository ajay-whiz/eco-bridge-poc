import { Actions, GET_QUESTION_ANSWER_LIST } from "../actions/pro-qa-action";

export function proQAReducer(state: any = null, action: Actions) {
  let questionAnswerList: any = [];

  switch (action.type) {
    case GET_QUESTION_ANSWER_LIST:
      console.log(action.paylod, state, 'action.paylod')
      if (action.paylod.resetState) {
        questionAnswerList = [];
      } else {
        questionAnswerList =
          state && state.questionAnswerList ? state.questionAnswerList : [];
      }
      return { ...state, questionAnswerList: [...questionAnswerList, ...action.paylod.data] };

    default:
      return state;
  }
}
