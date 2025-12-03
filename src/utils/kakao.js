let kakaoLoadingPromise = null;

export function loadKakao() {
  if (window.kakao && window.kakao.maps) {
    return Promise.resolve();
  }
  if (kakaoLoadingPromise) return kakaoLoadingPromise;

  kakaoLoadingPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const appKey = import.meta.env.VITE_KAKAO_JS_KEY;
    script.src = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${appKey}&libraries=clusterer&autoload=false`;
    script.onload = () => {
      window.kakao.maps.load(resolve);
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });

  return kakaoLoadingPromise;
}
