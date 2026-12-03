import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { loginUser } from "../../../services/Api.js";
import { useAuth } from "../../auth/AuthContext.jsx";

// Requires a valid email and a non-empty password for administrator login.
const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

function AdminLogin({ onComplete, onError }) {
  const { acceptSession } = useAuth();
  // React Hook Form handles administrator credential validation.
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(adminLoginSchema) });
  const onSubmit = async (data, submitEvent) => {
    submitEvent?.stopPropagation();
    try {
      const session = await loginUser({ ...data, role: "admin" });
      acceptSession(session);
      reset();
      onComplete({ type: "admin-login" });
    } catch (error) {
      onError(error);
    }
  };

  return (
    <div className="form-page">
      <div className="reware-form">

        <div className="reware-logo">RE-WEAR</div>

        <form data-form-type="admin-login" noValidate onSubmit={handleSubmit(onSubmit)}>
          <h1>Admin Login</h1>

          <label htmlFor="admin-email">Email</label>
          <input id="admin-email" type="email" autoComplete="username" placeholder="Enter email" required {...register("email")} />
          {errors.email && <span className="form-field-error" role="alert">{errors.email.message}</span>}

          <label htmlFor="admin-password">Password</label>
          <input id="admin-password" type="password" autoComplete="current-password" placeholder="Enter password" required {...register("password")} />
          {errors.password && <span className="form-field-error" role="alert">{errors.password.message}</span>}

          <button type="submit">Login</button>
        </form>

      </div>
    </div>
  );
}

export default AdminLogin;