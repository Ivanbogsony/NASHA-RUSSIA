using System;
namespace Orenburg
{
    [Serializable] public class Wall {public float x,z,w,d;}
    [Serializable] public class Chunk {public string name;public int first,count;}
    [Serializable] public class Layout {public Chunk[] groups;public Wall[] flat,yard;}
    public static partial class Trade
    {
        public static bool Free(Run s,Layout layout,float x,float z)
        {
            if(s.yard ? (Math.Abs(x)>9 || z < -9.7f || z>6.8f) : (Math.Abs(x)>3.27f || Math.Abs(z)>2.7f)) return false;
            foreach (var b in (s.yard ? layout.yard : layout.flat))
                if(Math.Abs(x-b.x)<b.w*.5f+.21f && Math.Abs(z-b.z)<b.d*.5f+.21f)return false;
            if (s.yard && Appointment(s)!=null && Math.Abs(x+3.28f)<.5f && Math.Abs(z-.44f)<.55f) return false;
            return true;
        }
        public static void Move(Run s,Layout l,float dx,float dz)
        {
            if(Free(s,l,s.x+dx,s.z)) s.x+=dx;
            if(Free(s,l,s.x,s.z+dz)) s.z+=dz;
        }
        public static void Door(Run s)
        {
            s.yard=!s.yard;
            s.x=s.yard ? -3 : .1f;
            s.z=s.yard ? -3.15f : -1.35f;
            s.yaw=0;s.pitch=-.13f;
        }
    }
}
