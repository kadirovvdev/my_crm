import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAppDispatch } from '@/store/hooks';
import { authService } from '@/services';
import { loginThunk } from '@/store/slices/authSlice';
import { Input, Button } from '@/components/common';
import styles from './AuthPages.module.css';

const schema = z.object({
  full_name: z.string().min(2, 'Name too short'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'At least 8 characters'),
});
type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const dispatch = useAppDispatch();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await authService.register(data);
      await dispatch(loginThunk({ email: data.email, password: data.password }));
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      toast.error(e.response?.data?.detail ?? 'Registration failed');
    }
  };

  return (
    <div className={styles.form}>
      <div className={styles.formHeader}>
        <h1 className={styles.formTitle}>Create account</h1>
        <p className={styles.formSub}>Join your team on CRM SaaS</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className={styles.fields}>
        <Input
          label="Full name"
          placeholder="Jane Smith"
          error={errors.full_name?.message}
          {...register('full_name')}
        />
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
          placeholder="Min. 8 characters"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" loading={isSubmitting} size="lg" style={{ width: '100%', marginTop: 4 }}>
          Create account
        </Button>
      </form>

      <p className={styles.switchLink}>
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </div>
  );
}
