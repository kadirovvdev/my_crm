import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setUser } from '@/store/slices/authSlice';
import { userService } from '@/services';
import { Input, Button, Card } from '@/components/common';
import { getInitials } from '@/utils';
import '@/assets/styles/components.css';
import styles from './ProfilePage.module.css';

const profileSchema = z.object({
  full_name: z.string().min(2, 'Name too short'),
  phone: z.string().optional(),
  department: z.string().optional(),
});
const pwSchema = z.object({
  current_password: z.string().min(1, 'Required'),
  new_password: z.string().min(8, 'At least 8 characters'),
});
type ProfileData = z.infer<typeof profileSchema>;
type PwData = z.infer<typeof pwSchema>;

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);

  const { register: rp, handleSubmit: hp, formState: { errors: ep, isSubmitting: sp } } = useForm<ProfileData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { full_name: user?.full_name ?? '', phone: user?.phone ?? '', department: user?.department ?? '' },
  });

  const { register: rpw, handleSubmit: hpw, reset: resetPw, formState: { errors: epw, isSubmitting: spw } } = useForm<PwData>({
    resolver: zodResolver(pwSchema),
  });

  const onProfileSubmit = async (data: ProfileData) => {
    try {
      const updated = await userService.updateMe(data);
      dispatch(setUser(updated));
      toast.success('Profile updated');
    } catch { toast.error('Update failed'); }
  };

  const onPasswordSubmit = async (data: PwData) => {
    try {
      await userService.changePassword(data);
      toast.success('Password changed');
      resetPw();
    } catch { toast.error('Current password is incorrect'); }
  };

  return (
    <div className={styles.page}>
      <div className="page-header">
        <div className="page-title">My Profile</div>
      </div>

      <div className={styles.grid}>
        {/* Avatar card */}
        <Card className={styles.avatarCard}>
          <div className={styles.avatarCircle}>{getInitials(user?.full_name ?? 'U')}</div>
          <div className={styles.userName}>{user?.full_name}</div>
          <div className={styles.userEmail}>{user?.email}</div>
          <span className={`badge badge-primary`} style={{ marginTop: 8 }}>{user?.role}</span>
        </Card>

        {/* Profile form */}
        <div>
          <Card style={{ marginBottom: 20 }}>
            <h3 style={{ fontWeight: 600, marginBottom: 20 }}>Personal Information</h3>
            <form onSubmit={hp(onProfileSubmit)}>
              <div className="grid-2" style={{ marginBottom: 16 }}>
                <Input label="Full Name" error={ep.full_name?.message} {...rp('full_name')} />
                <Input label="Email" value={user?.email ?? ''} disabled style={{ opacity: 0.6 }} />
                <Input label="Phone" placeholder="+1 555 000 0000" {...rp('phone')} />
                <Input label="Department" placeholder="Sales" {...rp('department')} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button type="submit" loading={sp}>Save Changes</Button>
              </div>
            </form>
          </Card>

          <Card>
            <h3 style={{ fontWeight: 600, marginBottom: 20 }}>Change Password</h3>
            <form onSubmit={hpw(onPasswordSubmit)}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 16 }}>
                <Input label="Current Password" type="password" error={epw.current_password?.message} {...rpw('current_password')} />
                <Input label="New Password" type="password" placeholder="Min. 8 characters" error={epw.new_password?.message} {...rpw('new_password')} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button type="submit" loading={spw}>Change Password</Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
