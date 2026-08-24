import { Layers, LogIn } from 'lucide-react'
import z from 'zod'
import { useForm } from "react-hook-form"
import { zodResolver } from '@hookform/resolvers/zod'
import { useLogin } from '#/features/auth/login/hooks/useLogin'

export default function Login() {
    const schema = z.object({
        email: z.email('Enter a valid email address'),
        password: z.string().min(1, 'Password is required'),
    })

    const { login } = useLogin()

    type FormValues = z.infer<typeof schema>

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
    })

    const onSubmit = (data: FormValues) => {
        login.mutate(data)
    }

    return (
        <div className="min-h-screen bg-[#F4F5F7] flex items-center justify-center p-6">
            <div className="w-full max-w-100 bg-white rounded-2xl border border-gray-100 p-10">

                {/* Logo */}
                <div className="flex items-center gap-2.5 mb-8">
                    <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
                        <Layers className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-lg font-semibold text-gray-900 tracking-tight">
                        Finansial
                    </span>
                </div>

                {/* Heading */}
                <h1 className="text-2xl font-semibold text-gray-900 tracking-tight mb-1.5">
                    Welcome back
                </h1>
                <p className="text-sm text-gray-500 mb-7">
                    Sign in to your account to continue
                </p>

                {/* Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label
                            htmlFor="email"
                            className="block text-[13px] font-medium text-gray-700 mb-1.5"
                        >
                            Email address
                        </label>
                        <input
                            {...register('email')}
                            id="email"
                            type="email"
                            placeholder="you@email.com"
                            className="w-full h-10.5 px-3.5 bg-gray-50 border border-gray-200
                         rounded-xl text-sm text-gray-900 outline-none
                         placeholder:text-gray-400
                         focus:border-blue-500 focus:bg-white
                         focus:ring-[3px] focus:ring-blue-500/10
                         transition-all"
                        />
                        {errors.email && (
                            <p className="mt-1.5 text-xs text-red-500">
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="block text-[13px] font-medium text-gray-700 mb-1.5"
                        >
                            Password
                        </label>
                        <input
                            {...register('password')}
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            className="w-full h-10.5 px-3.5 bg-gray-50 border border-gray-200
                         rounded-xl text-sm text-gray-900 outline-none
                         placeholder:text-gray-400
                         focus:border-blue-500 focus:bg-white
                         focus:ring-[3px] focus:ring-blue-500/10
                         transition-all"
                        />
                        {errors.password && (
                            <p className="mt-1.5 text-xs text-red-500">
                                {errors.password.message}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={login.isPending}
                        className="w-full h-11 mt-2 bg-blue-600 hover:bg-blue-700
                       disabled:opacity-50 text-white rounded-xl text-sm
                       font-medium flex items-center justify-center gap-2
                       transition-colors cursor-pointer"
                    >
                        <LogIn className="w-4 h-4" />
                        {login.isPending ? 'Signing in...' : 'Sign in'}
                    </button>
                </form>

                {/* Footer */}
                <div className="mt-7 pt-5 border-t border-gray-50 text-center text-xs text-gray-400">
                    Finansial — Personal Finance Tracker
                </div>
            </div>
        </div>
    )
}
