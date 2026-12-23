using System;
using UnityEngine;
namespace Orenburg
{
    public sealed class WorldView : MonoBehaviour
    {
        Camera cam;
        Handset phone;
        GameObject[] groups;
        Material paint;
        Texture2D shadows;
        Transform sky;
        public Layout layout;
        int lastRoom=-1;
        public void Setup()
        {
            joints=new MaterialPropertyBlock();
            layout=JsonUtility.FromJson<Layout>(Resources.Load<TextAsset>("Layout").text);
            byte[] data=Resources.Load<TextAsset>("World").bytes;
            var cameraObject=new GameObject("Камера игрока");
            cameraObject.tag="MainCamera";
            cam=cameraObject.AddComponent<Camera>();
            cameraObject.AddComponent<AudioListener>();
            cam.nearClipPlane=.05f;cam.farClipPlane=140;
            cam.clearFlags=CameraClearFlags.SolidColor;
            cam.backgroundColor=new Color(.91f,.58f,.39f);
            paint=new Material(Resources.Load<Shader>("Orenburg"));
            var runs=Resources.Load<TextAsset>("Sun").bytes;
            var bytes=new byte[2048*2048];int index=0;
            for(int i=0;i<runs.Length;i+=2)
                for(int n=0;n<runs[i];n++)bytes[index++]=runs[i+1];
            shadows=new Texture2D(2048,2048,TextureFormat.R8,false,true);
            shadows.LoadRawTextureData(bytes);shadows.Apply(false,true);
            shadows.filterMode=FilterMode.Bilinear;shadows.wrapMode=TextureWrapMode.Clamp;
            paint.SetTexture("_SunMap",shadows);
            phone=new GameObject("Осмотр телефона").AddComponent<Handset>();
            phone.transform.SetParent(transform,false);phone.Setup(paint);
            groups=new GameObject[layout.groups.Length];
            for(int j=0;j<groups.Length;j++)
            {
                var chunk=layout.groups[j];
                var obj=new GameObject(chunk.name);obj.transform.SetParent(transform);groups[j]=obj;
                var mesh=new Mesh {name=chunk.name,indexFormat=UnityEngine.Rendering.IndexFormat.UInt32};
                var verts=new Vector3[chunk.count];var cols=new Color32[chunk.count];
                var ids=new int[chunk.count];var uv=new Vector2[chunk.count];
                for(int i=0;i<chunk.count;i++){
                    int p=10*(chunk.first+i);
                    verts[i]=new Vector3(BitConverter.ToInt16(data,p),BitConverter.ToInt16(data,p+2),BitConverter.ToInt16(data,p+4))/256f;
                    cols[i]=new Color32(data[p+6],data[p+7],data[p+8],255);
                    uv[i]=new Vector2(data[p+9],0);ids[i]=i;
                }
                mesh.vertices=verts;mesh.colors32=cols;mesh.uv=uv;mesh.triangles=ids;mesh.RecalculateBounds();
                mesh.UploadMeshData(true);
                obj.AddComponent<MeshFilter>().sharedMesh=mesh;
                obj.AddComponent<MeshRenderer>().sharedMaterial=paint;
            }
            var globe=GameObject.CreatePrimitive(PrimitiveType.Sphere);
            Destroy(globe.GetComponent<Collider>());
            var g=globe.GetComponent<MeshFilter>().mesh;
            var skyUV=new Vector2[g.vertexCount];
            for(int i=0;i<skyUV.Length;i++)skyUV[i]=new Vector2(20,0);
            g.uv=skyUV;globe.GetComponent<Renderer>().sharedMaterial=paint;
            sky=globe.transform;sky.localScale=Vector3.one*204;
        }
        public void Frame(Run s,bool menu,bool seated,Lot inspection,float angle)
        {
            float time=Time.time;
            bool room=!menu && s!=null && !s.yard;
            if((room?1:0)!=lastRoom){
                lastRoom=room ? 1 : 0;
                paint.SetFloat("_Inside",lastRoom);
                for(int i=0;i<groups.Length;i++)groups[i].SetActive(room==(i==0));
            }
            groups[2].SetActive(!room && !menu && s!=null && Trade.Appointment(s)!=null);
            bool pursuit=s!=null && s.boss==1;
            float hour=s==null?19:s.minute%1440/60f;
            float light=Mathf.Min(hour-5.8f,19.5f-hour);
            paint.SetFloat("_Day",Mathf.Clamp01((light-.45f)/1.9f));
            paint.SetFloat("_Night",Mathf.Clamp01(-light/1.3f));
            paint.SetFloat("_Chase",pursuit?1:0);
            float t=pursuit?0:time;
            groups[3].transform.position=new Vector3((t*4.6f+22)%182-91,0,11);
            groups[4].transform.position=new Vector3(16-t*1.12f%32,.065f+.035f*Mathf.Abs(Mathf.Sin(t*5)),9);
            groups[5].SetActive(pursuit);
            if(pursuit){
                groups[5].transform.SetPositionAndRotation(new Vector3(s.hunterX,.038f*Mathf.Sin(time*12),s.hunterZ),Quaternion.Euler(0,Mathf.Atan2(s.hunterX-s.x,s.hunterZ-s.z)*Mathf.Rad2Deg,0));
            }
            groups[6].transform.SetPositionAndRotation(new Vector3(s==null?7:s.parkX,0,s==null?-4:s.parkZ),Quaternion.Euler(0,s==null?90:s.carYaw*Mathf.Rad2Deg,0));
            float flight=pursuit?Mathf.Min(11,s.chaseMs*.001f):0;
            groups[7].transform.position=new Vector3(-45+flight*1.7f,.02f+flight*1.45f,29+flight);
            bool dancing=s!=null && s.danceUntil>s.seconds;
            groups[8].transform.SetPositionAndRotation(new Vector3(-6,dancing ? .48f*Mathf.Abs(Mathf.Sin(time*6)) : 0,36),Quaternion.Euler(0,dancing?time*285:-24,0));
            groups[4].transform.rotation=Quaternion.Euler(0,90,0);
            Pose(4,.32f*Mathf.Sin(t*5));
            Pose(5,pursuit && s.chaseMs>=3700 ? .55f*Mathf.Sin(time*10) : 0);
            Pose(8,dancing ? .58f*Mathf.Sin(time*6) : 0);
            if(menu){
                cam.transform.SetPositionAndRotation(new Vector3(.26f*Mathf.Sin(time*.21f),1.43f,-7.65f),Quaternion.Euler(-6.42f,-2,0));
                cam.fieldOfView=59;
            }else if(s.wheel){
                float distance=7.6f;
                Vector3 p=new Vector3(s.x,0,s.z);
                Vector3 f=new Vector3(Mathf.Sin(s.carYaw),0,Mathf.Cos(s.carYaw));
                for(float d=2;d<=7.6f;d+=.3f){
                    Vector3 q=p-f*d;
                    foreach(var b in layout.yard)
                        if(Mathf.Abs(q.x-b.x)<b.w/2+.24f && Mathf.Abs(q.z-b.z)<b.d/2+.24f){distance=Mathf.Max(2.4f,d-.46f);break;}
                    if(distance<7.6f)break;
                }
                cam.transform.SetPositionAndRotation(p-f*distance+Vector3.up*(3.7f+(7.6f-distance)*.36f),Quaternion.Euler(14.55f+(7.6f-distance)*5.39f,s.carYaw*Mathf.Rad2Deg,0));
                cam.fieldOfView=67;
            }else if(pursuit && s.chaseMs<3700){
                cam.transform.SetPositionAndRotation(new Vector3(-45,1.37f,23+Mathf.Min(4,s.chaseMs*.0017f)),Quaternion.Euler(-3.44f,0,0));cam.fieldOfView=51;
            }else if(seated){
                cam.transform.SetPositionAndRotation(new Vector3(-.94f,1.292f,1.61f),Quaternion.Euler(6,0,0));cam.fieldOfView=53;
            }else{
                cam.transform.SetPositionAndRotation(new Vector3(s.x,1.58f,s.z),Quaternion.Euler(-s.pitch*Mathf.Rad2Deg,s.yaw*Mathf.Rad2Deg,0));cam.fieldOfView=70;
            }
            sky.position=cam.transform.position;
            phone.Show(cam,inspection,angle);
        }
        MaterialPropertyBlock joints;
        void Pose(int index,float swing)
        {
            joints.SetFloat("_ActorScale",index==5?1.635f:1);
            joints.SetFloat("_Swing",swing);
            groups[index].GetComponent<MeshRenderer>().SetPropertyBlock(joints);
        }
        void OnDestroy(){
            if(paint)Destroy(paint);
            if(shadows)Destroy(shadows);
            if(sky)Destroy(sky.gameObject);
            if(cam)Destroy(cam.gameObject);
            if(groups!=null) foreach(var g in groups) if(g)Destroy(g.GetComponent<MeshFilter>().sharedMesh);
        }
    }
}
