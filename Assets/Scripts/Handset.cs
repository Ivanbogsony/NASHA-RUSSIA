using UnityEngine;
namespace Orenburg
{
    // Размеры в метрах. Отдельная модель для осмотра, без коллайдеров мира.
    public sealed class Handset : MonoBehaviour
    {
        readonly Color32[] finishes={
            new Color32(56,60,78,255),new Color32(208,203,197,255),new Color32(119,193,169,255),
            new Color32(160,134,176,255),new Color32(77,139,203,255),new Color32(199,99,77,255),
            new Color32(194,155,91,255),new Color32(165,114,124,255)};
        Mesh back;
        int hue=-1;
        Material paint;
        Mesh Part(PrimitiveType type,Vector3 position,Vector3 size,Color32 tint,int surface=0)
        {
            var obj=GameObject.CreatePrimitive(type);
            obj.transform.SetParent(transform,false);
            obj.transform.localPosition=position;obj.transform.localScale=size;
            if(type==PrimitiveType.Cylinder)obj.transform.localRotation=Quaternion.Euler(90,0,0);
            Destroy(obj.GetComponent<Collider>());
            var m=obj.GetComponent<MeshFilter>().mesh;
            var uv=new Vector2[m.vertexCount];
            for(int i=0;i<uv.Length;i++)uv[i]=new Vector2(surface,0);
            m.uv=uv;Tint(m,tint);
            obj.GetComponent<MeshRenderer>().sharedMaterial=paint;
            return m;
        }
        static void Tint(Mesh mesh,Color32 color)
        {
            var cs=new Color32[mesh.vertexCount];
            for(int i=0;i<cs.Length;i++)cs[i]=color;
            mesh.colors32=cs;
        }
        public void Setup(Material mat)
        {
            paint=mat;var black=new Color32(25,28,37,255);
            Part(PrimitiveType.Cube,Vector3.zero,new Vector3(.078f,.164f,.009f),black);
            back=Part(PrimitiveType.Cube,new Vector3(0,0,-.005f),new Vector3(.076f,.162f,.002f),finishes[0]);
            Part(PrimitiveType.Cube,new Vector3(0,0,.005f),new Vector3(.073f,.154f,.001f),Color.white,8);
            Part(PrimitiveType.Cube,new Vector3(-.022f,.041f,-.007f),new Vector3(.022f,.065f,.003f),black);
            for (int i=0;i<3;i++){
                var v=new Vector3(-.022f,.062f-.021f*i,-.009f);
                Part(PrimitiveType.Cylinder,v,new Vector3(.017f,.001f,.017f),new Color32(142,141,144,255));
                Part(PrimitiveType.Cylinder,v-Vector3.forward*.001f,new Vector3(.014f,.001f,.014f),black);
                Part(PrimitiveType.Cylinder,v+new Vector3(-.002f,.002f,-.002f),new Vector3(.005f,.001f,.005f),new Color32(103,143,153,255));
            }
            Part(PrimitiveType.Cube,new Vector3(.039f,.028f,0),new Vector3(.003f,.023f,.004f),Color.gray);
            gameObject.SetActive(false);
        }
        public void Show(Camera cam,Lot p,float angle)
        {
            if(p==null){if(gameObject.activeSelf)gameObject.SetActive(false);return;}
            if(hue!=p.hue){hue=p.hue;Tint(back,finishes[hue]);}
            gameObject.SetActive(true);
            transform.position=cam.ViewportToWorldPoint(new Vector3(.165f,.5f,.253f));
            transform.rotation=cam.transform.rotation*Quaternion.Euler(-8,angle,-7);
        }
        void OnDestroy(){
            foreach(var mf in GetComponentsInChildren<MeshFilter>(true))if(mf.sharedMesh)Destroy(mf.sharedMesh);
        }
    }
}
