import { createBrowserRouter } from "react-router";

import { AuthRoute } from "./Auth";
export const Router = createBrowserRouter([
 ...AuthRoute
]);
