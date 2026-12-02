import { profile } from '../config/profile';
const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`;

export function LifeInterests() {
  return <>
    <div className="personality-mark"><div className="personality-name"><span>INFP</span><img src={asset('icons/infp.svg')} alt="INFP 小蝴蝶人格形象" /></div><p lang="zh-CN">我的 MBTI</p></div>
    <div className="detail-sections life-interests">
      <section className="esports-section"><h2>Esports</h2><div className="game-grid">
        <article className="game-card"><span className="game-icon valorant-icon"><img src={asset('icons/valorant.png')} alt="无畏契约" /></span><div><h3 lang="zh-CN">无畏契约</h3><p className="rank-label" lang="zh-CN">生涯最高</p><p className="rank-value" lang="zh-CN">铂金三</p></div></article>
        <article className="game-card"><img className="game-icon naraka-icon" src={asset('icons/naraka.jpg')} alt="永劫无间红底黑色彼岸花图标" /><div><h3 lang="zh-CN">永劫无间</h3><p className="rank-label" lang="zh-CN">历史最高</p><p className="rank-value" lang="zh-CN">修罗 <span>4900+</span></p></div></article>
      </div></section>
      <section className="interest-section"><h2>Music</h2><p lang="zh-CN">音乐，也是日常的一部分。</p>
        <a className="playlist-link" href={profile.playlist} target="_blank" rel="noopener noreferrer"><span lang="zh-CN">我的网易云歌单</span><span>Listen on NetEase</span></a>
      </section>
      <section className="interest-section"><h2>Hiking</h2><p lang="zh-CN">我的户外爱好：徒步。</p></section>
    </div>
    <section className="life-gallery" aria-labelledby="life-gallery-title"><h2 id="life-gallery-title">Moments of My Life</h2><div className="photo-grid">
      {profile.lifePhotos.map(photo => <figure key={photo.src}><img src={asset(photo.src)} alt={photo.alt} loading="lazy" /></figure>)}
    </div></section>
  </>;
}
