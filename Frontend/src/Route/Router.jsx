import { createBrowserRouter } from "react-router";

import { AuthRoute } from "./Auth";
import { FoodRoute } from "./Donor/Food";
export const Router = createBrowserRouter([
 ...AuthRoute,
 ...FoodRoute
]);
