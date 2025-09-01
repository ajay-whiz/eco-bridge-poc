import { createFeatureSelector, createSelector } from "@ngrx/store";

const userSelector = createFeatureSelector("user");
const proSelector = createFeatureSelector("pro")

export const getServices = createSelector(userSelector, (state: any) => {
  return (
    state &&
    state.user &&
    state.user.data &&
    state.user.data.business &&
    state.user.data.business.locations &&
    state.user.data.business.locations[0] &&
    state.user.data.business.locations[0].location &&
    state.user.data.business.locations[0].location.services
  );
});


export const getConditionsTreated = createSelector(userSelector, (state: any) => {
  return (
    state &&
    state.user &&
    state.user.data &&
    state.user.data.business &&
    state.user.data.business.locations &&
    state.user.data.business.locations[0] &&
    state.user.data.business.locations[0].location &&
    state.user.data.business.locations[0].location.conditions_treated
  );
});

export const showTitleForConditions = createSelector(userSelector, (state: any) => {
  return (
    state &&
    state.user &&
    state.user.data &&
    state.user.data.business &&
    state.user.data.business.locations &&
    state.user.data.business.locations[0] &&
    state.user.data.business.locations[0].location &&
    state.user.data.business.locations[0].location.show_conditions_treated_title
  );
});

export const showTitleForservices = createSelector(userSelector, (state: any) => {
  return (
    state &&
    state.user &&
    state.user.data &&
    state.user.data.business &&
    state.user.data.business.locations &&
    state.user.data.business.locations[0] &&
    state.user.data.business.locations[0].location &&
    state.user.data.business.locations[0].location.show_services_title
  );
});

export const getCommaSeparetedService = createSelector(proSelector, (state: any) => {
  console.log(state, 'state')
  console.log(state.proUser.business.locations[0].location.csv_services, 'state')
  return (
    state &&
    state.proUser &&
    state.proUser.business &&
    state.proUser.business.locations &&
    state.proUser.business.locations[0] &&
    state.proUser.business.locations[0].location &&
    state.proUser.business.locations[0].location.csv_services
  )
})

export const getCommaSeparetedConditions = createSelector(proSelector, (state: any) => {
  return (
    state &&
    state.proUser &&
    state.proUser.business &&
    state.proUser.business.locations &&
    state.proUser.business.locations[0] &&
    state.proUser.business.locations[0].location &&
    state.proUser.business.locations[0].location.csv_conditions
  )
})

