import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";

const Home = lazy(() => import("./pages/Home"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Campaigns = lazy(() => import("./pages/Campaigns"));
const Donate = lazy(() => import("./pages/Donate"));
const MyDonations = lazy(() => import("./pages/MyDonations"));
const Donors = lazy(() => import("./pages/Donors"));
const Volunteers = lazy(() => import("./pages/Volunteers"));
const Ngos = lazy(() => import("./pages/Ngos"));
const NgoDetails = lazy(() => import("./pages/NgoDetails"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const Profile = lazy(() => import("./pages/profile"));

function App() {
  return (
    <Suspense fallback={<p role="status">Loading page...</p>}>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="campaigns" element={<Campaigns />} />
          <Route path="donate" element={<Donate />} />
          <Route path="my-donations" element={<MyDonations />} />
          <Route path="donors" element={<Donors />} />
          <Route path="volunteers" element={<Volunteers />} />
          <Route path="ngos" element={<Ngos />} />
          <Route path="ngos/:id" element={<NgoDetails />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default App;
