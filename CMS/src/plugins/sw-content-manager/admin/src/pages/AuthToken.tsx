export const getAuthToken = () => {
   const token = JSON.parse(sessionStorage.getItem("jwtToken") || '') ;
   let header = { headers: {"Content-Type": "application/json","Authorization" : `Bearer ${token}`}} 
   return header;
};

export const getAuthorization = () => {
   const token = JSON.parse(sessionStorage.getItem("jwtToken") || '') ;
   let header = {"Authorization" : `Bearer ${token}`} 
   return header;
};