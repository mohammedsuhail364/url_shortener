import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import TextField from "./TextField";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";
import toast from "react-hot-toast";

const Register = () => {
  const [loader, setLoader] = useState(false);
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      username: "",
      email: "",
      password: "",
    },
    mode: "onTouched",
  });

  // 🚨 Prevent access if already logged in
  useEffect(() => {
    const token = sessionStorage.getItem("JWT_TOKEN");
    if (token) {
      navigate("/dashboard"); // redirect to home
    }
  }, [navigate]);

  const registerHandler = async (data) => {
    setLoader(true);
    try {
      const { data: response } = await api.post(
        "/api/auth/public/register",
        data
      );
      reset();
      navigate("/login");
      toast.success("Registration Successful");
    } catch (error) {
      console.log(error);
      toast.error("Registration Failed");
    } finally {
      setLoader(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <form
        onSubmit={handleSubmit(registerHandler)}
        className="sm:w-[450px] w-full max-w-md bg-white shadow-2xl py-8 sm:px-10 px-6 rounded-2xl border border-gray-100"
      >
        <h1 className="text-center font-serif text-blue-700 font-bold lg:text-3xl text-2xl mb-2">
          Register Here
        </h1>
        <hr className="border-gray-300 mb-6" />

        <div className="flex flex-col gap-4">
          <TextField
            label="UserName"
            required
            id="username"
            type="text"
            message="*Username is required"
            placeholder="Type your username"
            register={register}
            errors={errors}
          />
          <TextField
            label="Email"
            required
            id="email"
            type="email"
            message="*Email is required"
            placeholder="Type your email"
            register={register}
            errors={errors}
          />
          <TextField
            label="Password"
            required
            id="password"
            type="password"
            message="*Password is required"
            placeholder="Type your password"
            register={register}
            min={6}
            errors={errors}
          />
        </div>

        <button
          type="submit"
          className="bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold text-white w-full py-2 mt-6 hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 rounded-md shadow-md hover:shadow-lg disabled:opacity-60"
          disabled={loader}
        >
          {loader ? "Loading..." : "Register"}
        </button>

        <p className="text-center text-sm text-slate-700 mt-6">
          Already have an account?
          <Link
            to="/login"
            className="font-semibold underline hover:text-blue-900 ml-1"
          >
            <span className="text-blue-700">Login</span>
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Register;
