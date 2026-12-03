import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { loginUser } from "../../../services/Api.js";
import { useAuth } from "../../auth/AuthContext.jsx";

// Requires a valid email and password before a buyer login can be submitted.
const buyerLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

function BuyerLogin({ onComplete, onError }) {
  const { acceptSession } = useAuth();
  // React Hook Form tracks credential fields and validation errors.
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(buyerLoginSchema) });
  const onSubmit = async (data, submitEvent) => {
    submitEvent?.stopPropagation();
    try {
      const session = await loginUser({ ...data, role: "buyer" });
      acceptSession(session);
      reset();
      onComplete({ type: "buyer-login" });
    } catch (error) {
      onError(error);
    }
  };

  return (
    <div className="form-page">
      <div className="reware-form">

        <div className="reware-logo">RE-WEAR</div>

        <form data-form-type="buyer-login" noValidate onSubmit={handleSubmit(onSubmit)}>
          <h1>Buyer Login</h1>

          <label htmlFor="buyer-login-email">Email</label>
          <input id="buyer-login-email" type="email" autoComplete="username" placeholder="Enter email" required {...register("email")} />
          {errors.email && <span className="form-field-error" role="alert">{errors.email.message}</span>}

          <label htmlFor="buyer-login-password">Password</label>
          <input id="buyer-login-password" type="password" autoComplete="current-password" placeholder="Enter password" required {...register("password")} />
          {errors.password && <span className="form-field-error" role="alert">{errors.password.message}</span>}

          <button type="submit">Login</button>
        </form>

      </div>
    </div>
  );
}

export default BuyerLogin;