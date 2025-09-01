import { environment } from "./../../../environments/environment";
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";

@Injectable({
  providedIn: "root",
})
export class FeedbackService {
  constructor(private http: HttpClient) {}

  async saveFeedbackForm(payload: any) {

    return new Promise(async (resolve, rejects) => {
      this.http.post(`${environment.apiUrl}/feedback/add`, payload).subscribe(
        (res: any) => resolve(res),
        (e: any) => rejects(e)
      );
    });
  }
}
