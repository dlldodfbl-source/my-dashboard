import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });

  const handleSubmit = e => {
    e.preventDefault();
    register(form.username, form.password);
    navigate("/");
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-3">
        <label className="form-label">اسم المستخدم</label>
        <input
          type="text"
          className="form-control"
          required
          value={form.username}
          onChange={e => setForm({ ...form, username: e.target.value })}
        />
      </div>

      <div className="mb-3">
        <label className="form-label">كلمة المرور</label>
        <input
          type="password"
          className="form-control"
          required
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
        />
      </div>

      <button type="submit" className="btn btn-success w-100">
        إنشاء حساب
      </button>

      <p className="text-center mt-3 mb-0">
        لديك حساب بالفعل؟ <Link to="/auth/login">تسجيل الدخول</Link>
      </p>
    </form>
  );
}