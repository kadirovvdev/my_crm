import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loginThunk } from '@/store/slices/authSlice';
import { Input, Button } from '@/components/common';
import styles from './AuthPages.module.css';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password required'),
});
type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const isLoading = useAppSelector((s) => s.auth.isLoading);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    const result = await dispatch(loginThunk(data));
    if (loginThunk.rejected.match(result)) {
      toast.error(result.payload as string ?? 'Login failed');
    }
  };

  return (
    <div className={styles.form}>
      <div className={styles.formHeader}>
        <h1 className={styles.formTitle}>Welcome back</h1>
        <p className={styles.formSub}>Sign in to your CRM account</p>
      </div>

      <div className={styles.demoBox}>
        <span className={styles.demoLabel}>Demo credentials</span>
        <code>admin@crm.com / Admin@123456</code>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className={styles.fields}>
        <Input
          label="Email address"
          type="email"
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" loading={isLoading} size="lg" style={{ width: '100%', marginTop: 4 }}>
          Sign in
        </Button>
      </form>

      <p className={styles.switchLink}>
        Don't have an account? <Link to="/register">Create one</Link>
      </p>
    </div>
  );
}
