import { BrowserRouter, Routes, Route } from "react-router-dom";

// USER
import Home from "./pages/Home";
import BooksUser from "./pages/user/BooksUser";
import Rules from "./pages/user/Rules";
import MemberAuth from "./pages/user/MemberAuth";

// ADMIN
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Books from "./pages/Books";
import Students from "./pages/Students";

// USER AUTH/PAGES
import LoginChoose from "./pages/user/LoginChoose";
import Profile from "./pages/user/Profile";

import BorrowingsAdmin from "./pages/BorrowingsAdmin";
import ReturnsAdmin from "./pages/ReturnsAdmin";
import FinesAdmin from "./pages/FinesAdmin";

import RulesAdmin from "./pages/RulesAdmin";
import ProtectedRoute from "./router/ProtectedRoute";

import AdminAccount from "./pages/AdminAccount";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* USER */}

        <Route path="/" element={<Home />} />

        <Route path="/books-user" element={<BooksUser />} />

        <Route path="/rules" element={<Rules />} />

        <Route path="/member-auth" element={<MemberAuth />} />

        {/* LOGIN (choose role) */}
        <Route path="/login-choose" element={<LoginChoose />} />

        {/* USER PROFILE */}
        <Route path="/profile" element={<Profile />} />

        {/* LOGIN */}

        <Route path="/login" element={<Login />} />

        {/* ADMIN */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/books"
          element={
            <ProtectedRoute>
              <Books />
            </ProtectedRoute>
          }
        />

        <Route
          path="/students"
          element={
            <ProtectedRoute>
              <Students />
            </ProtectedRoute>
          }
        />

        <Route
          path="/borrowings"
          element={
            <ProtectedRoute>
              <BorrowingsAdmin />
            </ProtectedRoute>
          }
        />

        <Route
          path="/borrowings/return"
          element={
            <ProtectedRoute>
              <ReturnsAdmin />
            </ProtectedRoute>
          }
        />

        <Route
          path="/borrowings/fines"
          element={
            <ProtectedRoute>
              <FinesAdmin />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/rules"
          element={
            <ProtectedRoute>
              <RulesAdmin />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/account"
          element={
            <ProtectedRoute>
              <AdminAccount />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
