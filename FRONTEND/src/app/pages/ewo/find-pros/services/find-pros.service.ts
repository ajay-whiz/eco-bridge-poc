import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

@Injectable({ providedIn: "root" })
export class FindProService {
  clickString: BehaviorSubject<string> = new BehaviorSubject('');
}