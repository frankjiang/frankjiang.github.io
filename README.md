The personal homepage of Frank Jiang.

The GitHub Pages entry point is `index.html`. Edit news and publications there. News entries with the `more-news` class appear under All news. Each publication has a `data-type` of `conference`, `preprint` or `report` for filtering.

## Local preview

```sh
ruby preview.rb
```

Open [the local homepage](http://127.0.0.1:4173/). The preview server forwards all three films’ HLS requests to OSS. GitHub Pages plays directly from OSS.

## Research media

The profile uses the original `images/frankjiang.png` avatar. The point-cloud landscape in `images/terrain.webp` is a decorative procedural illustration. On wide screens the profile, contact addresses and open positions stay alongside the research. On smaller screens they appear before the biography.

The 12 selected publications link to their project pages through title covers. Nine covers in `images/covers/` come from the [Fantasy AIGC team library](https://fantasy-amap.github.io/#research), including the team’s concept artwork for FantasyVLN, FantasyHSI, and FantasyTalking2. The other three use the same covers as the featured films. The 2025 FantasyPortrait release remains in the news archive.

Geist, GSAP with ScrollTrigger and hls.js are served from `vendor/`. The preview requires no package installation or JavaScript build step.

- ABot-World-0.5 plays the complete English launch film from the project page with adaptive 360p to 1440p video and a shared stereo AAC track. `images/abot-world-0-5-cover.webp` preserves the full artwork of the project poster. [HLS master playlist](https://amap-cvlab.oss-cn-zhangjiakou.aliyuncs.com/github/abot-world-0-5/launch/en/master.m3u8) · [Original poster](https://amap-cvlab.github.io/ABot-World/assets/world-05/ABot-World-0.5-poster.png)
- FantasyWorld 1.0 plays the complete OSS HLS film with adaptive 360p and 480p video and the shared original stereo AAC track. `images/fantasyworld-cover.webp` is the existing branded cover. [HLS master playlist](https://amap-cvlab.oss-cn-zhangjiakou.aliyuncs.com/github/fantasy-world-20261214/film/master.m3u8) · [Branded cover](https://amap-cvlab.github.io/ABot-World/assets/research/fantasyworld-title.webp)
- FantasyTalking plays the full OSS HLS film with adaptive 360p, 720p and 1080p video and a shared stereo AAC track. `images/fantasy-talking-brand.webp` is the original poster from the FantasyTalking project page. [HLS master playlist](https://amap-cvlab.oss-cn-zhangjiakou.aliyuncs.com/github/fantasy-talking/film/master.m3u8) · [Title artwork](https://fantasy-amap.github.io/fantasy-talking/assets/fantasy-talking-brand.webp)
