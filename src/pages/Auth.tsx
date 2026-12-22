import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check as Tick, ChevronLeft } from 'lucide-react';
import { img } from '../data';
import { useStore } from '../store';
import { Button, Check, Field, Logo, Modal } from '../ui';

const Auth = ({ photo, children, back }: { photo: string; children: ReactNode; back?: string }) => <main className="auth"><div className="auth-photo"><img src={img(photo)} alt="" /><Logo /></div><div className="auth-side"><div className="auth-in">{back && <Link className="back" to={back}><ChevronLeft /> Назад</Link>}{children}</div></div></main>;
const DEMO = 'Это демо: проверки на сервере нет, пароль не сохраняется.';

export function Login() {
  const s = useStore(), nav = useNavigate();
  return <Auth photo="auth-login"><h1>С возвращением 👋</h1><p className="muted">Войдите в свой аккаунт</p>
    <form className="form" onSubmit={(e) => { e.preventDefault(); s.setLogged(true); nav('/profile'); }}>
      <Field label="Электронная почта" type="email" name="email" required autoComplete="email" placeholder="name@example.com" /><Field label="Пароль" type="password" name="password" required autoComplete="current-password" />
      <div className="row"><Check defaultChecked>Запомнить меня</Check><Link to="/forgot">Забыли пароль?</Link></div>
      <Button type="submit">Войти</Button><p className="muted">Нет аккаунта? <Link className="u" to="/signup">Зарегистрироваться</Link></p><small className="muted">{DEMO}</small></form></Auth>;
}
export function Signup() {
  const s = useStore(), nav = useNavigate();
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const d = new FormData(e.currentTarget); s.setUser((u) => ({ ...u, first: String(d.get('first')), last: String(d.get('last')), email: String(d.get('email')) })); s.setLogged(true); nav('/profile'); };
  return <Auth photo="auth-signup"><h1>Создать аккаунт</h1><p className="muted">Заполните данные</p><form className="form" onSubmit={submit}>
    <Field label="Имя" name="first" required autoComplete="given-name" /><Field label="Фамилия" name="last" required autoComplete="family-name" /><Field label="Электронная почта" type="email" name="email" required autoComplete="email" /><Field label="Пароль" type="password" name="password" required minLength={8} autoComplete="new-password" />
    <Check required>Принимаю <Link className="u" to="/terms">условия продажи</Link></Check><Button type="submit">Зарегистрироваться</Button><p className="muted">Уже есть аккаунт? <Link className="u" to="/login">Войти</Link></p><small className="muted">{DEMO}</small></form></Auth>;
}
export function Forgot() {
  const nav = useNavigate();
  return <Auth photo="auth-forgot" back="/login"><h1>Забыли пароль?</h1><p className="muted">Укажите почту, на которую зарегистрирован аккаунт. Мы отправим код для сброса пароля.</p>
    <form className="form" onSubmit={(e) => { e.preventDefault(); nav('/otp'); }}><Field label="Электронная почта" type="email" required autoComplete="email" placeholder="name@example.com" /><Button type="submit">Отправить код</Button></form></Auth>;
}
export function Otp() {
  const nav = useNavigate();
  const box = useRef<HTMLDivElement>(null);
  const [code, setCode] = useState(['', '', '', '', '']);
  const [ok, setOk] = useState(false);
  const focus = (i: number) => box.current?.querySelectorAll('input')[Math.max(0, Math.min(4, i))]?.focus();
  const type = (i: number, v: string) => { const d = v.replace(/\D/g, ''); setCode((c) => c.map((x, k) => k === i ? d[0] ?? '' : k > i && d[k - i] ? d[k - i] : x)); if (d) focus(i + d.length); };
  return <Auth photo="auth-otp" back="/forgot"><h1>Введите код</h1><p className="muted">Мы отправили код на вашу почту. В демо подойдут любые 5&nbsp;цифр.</p>
    <form className="form" onSubmit={(e) => { e.preventDefault(); setOk(true); }}><div className="otp" ref={box}>{code.map((c, i) => <input key={i} value={c} required inputMode="numeric" aria-label={`Цифра ${i + 1}`} onChange={(e) => type(i, e.target.value.length > 1 && c ? e.target.value.replace(c, '') : e.target.value)} onKeyDown={(e) => { if (e.key === 'Backspace' && !c) focus(i - 1); }} />)}</div><Button type="submit">Подтвердить</Button></form>
    {ok && <Modal center title="Пароль изменён" onClose={() => nav('/login')}><span className="halo"><i><Tick /></i></span><h3>Пароль успешно изменён</h3><p>Теперь можно войти с новым паролем.</p><Button onClick={() => nav('/login')}>Вернуться ко входу</Button></Modal>}</Auth>;
}
