'use client';

import {
  Paper,
  TextInput,
  PasswordInput,
  Checkbox,
  Button,
  Title,
  Text,
  Container,
  Group,
  Anchor,
  Stack,
} from '@mantine/core';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '@/store/useAuthStore';
import { createSession } from '@/app/actions/auth';
import { z,} from 'zod';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginSchema, LoginInput } from '../../../lib/schemas/auth.schema'
import { showSuccessNotification, showErrorNotification, showWarningNotification } from '@/lib/notifications';


export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((state) => state.setAuth);

  const router = useRouter();

  const {
    register,
    handleSubmit,
    control,
    setError,
    reset,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      login: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (values: LoginInput) => {
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/cms/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        // credentials: 'include', // IMPORTANT: Allows cookies to be set and sent
        body: JSON.stringify({
          username: values.login,
          password: values.password,
        }),
      });
    
      const data = await res.json();
        console.log('data',data);
      if (data.result === 'success') {
        // 1. Save user data to Zustand for the UI
        setAuth(data.data.user, data.data.token);

        // 2. Save the JWT to an HttpOnly cookie via Server Action
        await createSession(data.data.token);
        document.cookie = `auth-token=${data.data.token}; path=/; max-age=604800; SameSite=Lax`;
        showSuccessNotification('Login Success', data.message || 'Credentials authenticated');
        // 3. Redirect to the protected dashboard
        window.location.href = '/dashboard';
      } else {
        // Handle login failure
        showErrorNotification('Login Failed', data.message || 'Incorrect credentials');
        reset({
          login: values.login, // Keep the login they entered
          password: '', // Clear the password
        });
      }
    } catch (error) {
      showErrorNotification('Error', 'Something went wrong. Please try again.');
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size={420} my={40}>
      <Title ta="center" fw={900} style={{ fontSize: '2rem' }}>
        Welcome back!
      </Title>
      <Text c="dimmed" size="sm" ta="center" mt={5}>
        Do not have an account yet?{' '}
        <Anchor size="sm" component="button">
          Create account
        </Anchor>
      </Text>

      <Paper withBorder shadow="md" p={30} mt={30} radius="md">
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack>
            <TextInput
              label="Login"
              // placeholder="you@example.com"
              required
              {...register('login')}
              error={errors.login?.message}
            />

            <PasswordInput
              label="Password"
              placeholder="Your password"
              required
              {...register('password')}
              error={errors.password?.message}
            />

            <Group justify="space-between">
              <Controller
                name="rememberMe"
                control={control}
                render={({ field }) => (
                  <Checkbox
                    label="Remember me"
                    checked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              <Anchor component="button" size="sm" type="button">
                Forgot password?
              </Anchor>
            </Group>

            <Button type="submit" fullWidth loading={loading}>
              Sign in
            </Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  );
}