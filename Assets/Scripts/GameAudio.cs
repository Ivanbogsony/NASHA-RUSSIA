using UnityEngine;
namespace Orenburg
{
    public sealed class GameAudio : MonoBehaviour
    {
        AudioSource source;
        AudioClip tone,ambient,chase;
        AudioSource background;
        public bool muted;
        public void Mute(){muted=!muted;AudioListener.volume=muted?0:1;PlayerPrefs.SetInt("muted",muted?1:0);}
        public void Ambience(Run s,bool pause){
            var clip=s==null || !s.yard ? null : s.boss==1?chase:ambient;
            if(clip!=background.clip){
                background.Stop();background.clip=clip;
                background.volume=clip==chase ? .58f : .33f;
                if(clip)background.Play();
            }
            if(pause)background.Pause();
            else if(clip && !background.isPlaying)background.UnPause();
        }
        void Awake()
        {
            background=gameObject.AddComponent<AudioSource>();background.spatialBlend=0;background.loop=true;
            ambient=Resources.Load<AudioClip>("Street");chase=Resources.Load<AudioClip>("Chase");
            muted=PlayerPrefs.GetInt("muted",0)!=0;AudioListener.volume=muted?0:1;
            source=gameObject.AddComponent<AudioSource>();source.spatialBlend=0;
            const int rate=24000;
            var samples=new float[rate/5];
            for(int i=0;i<samples.Length;i++){
                float t=(float)i/rate;
                samples[i]=.15f*Mathf.Sin(2*Mathf.PI*440*t)*Mathf.Exp(-27*t)*Mathf.Clamp01(280*t);
            }
            tone=AudioClip.Create("Уведомление",samples.Length,1,rate,false);
            tone.SetData(samples,0);
        }
        public void Play(float pitch=1){source.pitch=pitch;source.PlayOneShot(tone);}
        void OnDestroy(){if(tone)Destroy(tone);}
    }
}
