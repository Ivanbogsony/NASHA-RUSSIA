using System;
namespace Orenburg
{
    [Serializable] public class Wall {public float x,z,w,d;}
    [Serializable] public class Chunk {public string name;public int first,count;}
    [Serializable] public class Layout {public Chunk[] groups;public Wall[] flat,yard;public Place[] points;public int[] roadsX,roadsZ;}
    public static partial class Trade
    {
        // @logic
        public static bool Free(Run s,Layout layout,float x,float z)
        {
            float pad=s.wheel?1.66f:0.23f;
            if(s.yard ? (Math.Abs(x)>89-pad || z < -59+pad || z>78-pad) : (Math.Abs(x)>3.27f || Math.Abs(z)>2.7f)) return false;
            if(s.boss==1 && (x<-60 || x>-30 || z<18 || z>36))return false;
            foreach (var b in (s.yard ? layout.yard : layout.flat))
                if(Math.Abs(x-b.x)<b.w*0.5f+pad && Math.Abs(z-b.z)<b.d*0.5f+pad)return false;
            if (s.yard && Appointment(s)!=null && Math.Abs(x+3.28f)<0.5f+pad && Math.Abs(z-0.44f)<0.55f+pad) return false;
            if(s.yard && !s.wheel && s.boss!=1 && (s.parkX-x)*(s.parkX-x)+(s.parkZ-z)*(s.parkZ-z)<1.86f)return false;
            return true;
        }
        public static void Restore(Run s,Layout l)
        {
            if(s.boss==1){
                s.wheel=false;s.yard=true;
                if(!Free(s,l,s.x,s.z)){s.x=-45;s.z=23;}
                return;
            }
            if(s.wheel){s.yard=true;s.x=s.parkX;s.z=s.parkZ;}
            if(Free(s,l,s.x,s.z))return;
            if(s.wheel){s.parkX=7;s.parkZ=-4;s.x=7;s.z=-4;s.speed=0;return;}
            s.x=s.yard ? -3 : 0.1f;
            s.z=s.yard ? -3.15f : -1.35f;
            if(s.yard && !Free(s,l,s.x,s.z)){s.x=-7;s.z=-4;}
        }
        public static void Move(Run s,Layout l,float dx,float dz)
        {
            if(Free(s,l,s.x+dx,s.z)) s.x+=dx;
            if(Free(s,l,s.x,s.z+dz)) s.z+=dz;
        }
        public static void Door(Run s)
        {
            if(s.wheel || s.boss==1)return;
            s.yard=!s.yard;
            s.x=s.yard ? -3 : 0.1f;
            s.z=s.yard ? -3.15f : -1.35f;
            s.yaw=0;s.pitch=-0.13f;
        }
        public static bool Ride(Run s,Layout l)
        {
            if(s.boss==1 || !Near(s,s.parkX,s.parkZ,4.2f))return false;
            if(s.wheel){
                s.wheel=false;s.speed=0;
                for(int i=0;i<8;i++){
                    float a=0.7854f*i;
                    float x=s.parkX+Sin(a)*3.1f;
                    float z=s.parkZ+Cos(a)*3.1f;
                    if(Free(s,l,x,z)){s.x=x;s.z=z;s.yaw=a+3.14159f;s.pitch=-0.2f;return true;}
                }
                s.wheel=true;return false;
            }
            s.wheel=true;s.x=s.parkX;s.z=s.parkZ;s.yaw=s.carYaw;s.pitch=-0.14f;s.speed=0;
            return true;
        }
        public static void Drive(Run s,Layout l,float dt,float throttle,float steer,bool brake)
        {
            if(!s.wheel)return;
            float drag=brake ? 13 : 1.6f;
            s.speed+=Math.Min(Math.Abs(s.speed),drag*dt)*(s.speed>0 ? -1 : 1);
            if(s.gas>0 && !brake)s.speed=Math.Max(-5,Math.Min(15,s.speed+throttle*dt*7));
            s.carYaw+=steer*dt*Math.Min(1.7f,Math.Abs(s.speed)*0.32f)*(s.speed<0?-1:1);
            s.yaw=s.carYaw;
            float x=s.x+Sin(s.carYaw)*s.speed*dt;
            float z=s.z+Cos(s.carYaw)*s.speed*dt;
            if(!Free(s,l,x,z)){s.speed=0;return;}
            s.x=x;s.z=z;s.parkX=x;s.parkZ=z;
            s.carTicks+=TravelUnits(Math.Abs(s.speed)*dt);
            if(s.carTicks>=6900){s.carTicks-=6900;s.gas=Math.Max(0,s.gas-1);}
        }
        // @end
        public static float Sin(float a){return (float)Math.Sin(a);}
        public static float Cos(float a){return (float)Math.Cos(a);}
        public static int TravelUnits(float f){return (int)Math.Round(f*100);}
    }
}
