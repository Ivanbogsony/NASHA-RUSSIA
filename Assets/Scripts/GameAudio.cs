using UnityEngine;
namespace Orenburg
{
    public sealed class GameAudio : MonoBehaviour
    {
        AudioSource source;
        AudioClip tone;
        void Awake()
        {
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
