import { profile } from '../config/profile';
export function Portrait() {
  return <figure className={`portrait${profile.portrait ? '' : ' portrait-empty'}`}>
    {profile.portrait ? <img src={`${import.meta.env.BASE_URL}${profile.portrait}`} alt={profile.portraitAlt} /> : <>
      <svg viewBox="0 0 64 80" fill="none" aria-hidden="true"><circle cx="32" cy="24" r="13" /><path d="M9 73v-9c0-14 10-24 23-24s23 10 23 24v9" /></svg>
      <span lang="zh-CN">证件照</span>
    </>}
  </figure>;
}
