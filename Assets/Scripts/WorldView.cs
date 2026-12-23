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
        Transform sky;
        public Layout layout;
        int lastRoom=-1;
        public void Setup()
        {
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
            groups[3].transform.position=new Vector3((time*4.6f+22)%72-36,0,11);
            groups[4].transform.position=new Vector3(9-time*1.12f%20,.026f*Mathf.Abs(Mathf.Sin(time*5)),7.3f);
            if(menu){
                cam.transform.SetPositionAndRotation(new Vector3(.26f*Mathf.Sin(time*.21f),1.43f,-7.65f),Quaternion.Euler(-6.42f,-2,0));
                cam.fieldOfView=59;
            }else if(seated){
                cam.transform.SetPositionAndRotation(new Vector3(-.94f,1.292f,1.61f),Quaternion.Euler(6,0,0));cam.fieldOfView=53;
            }else{
                cam.transform.SetPositionAndRotation(new Vector3(s.x,1.58f,s.z),Quaternion.Euler(-s.pitch*Mathf.Rad2Deg,s.yaw*Mathf.Rad2Deg,0));cam.fieldOfView=70;
            }
            sky.position=cam.transform.position;
            phone.Show(cam,inspection,angle);
        }
        void OnDestroy(){
            if(paint)Destroy(paint);
            if(sky)Destroy(sky.gameObject);
            if(cam)Destroy(cam.gameObject);
            if(groups!=null) foreach(var g in groups) if(g)Destroy(g.GetComponent<MeshFilter>().sharedMesh);
        }
    }
}
