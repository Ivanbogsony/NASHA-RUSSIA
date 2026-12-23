using System;
using System.Collections.Generic;

namespace Orenburg
{
    [Serializable]
    public class Catalog
    {
        public Phone[] models;
    }
    [Serializable]
    public class Phone
    {
        public string code, name, brand, memory, chip, screen;
        public int value, demand, mah;
        public int[] parts;
    }
    [Serializable]
    public class Rules
    {
        public int initial, slots, openingPrice, analogDiscount, target;
        public string starter;
        public int[] weights, low, high, repairPercent, loss;
        public string[] checks, faults, parts, names, districts, styles, favorites;
    }
    // @records
    [Serializable]
    public class Lot
    {
        public int id = 0;
        public Phone model = null;
        // 0 витрина, 1 бронь, 2 у игрока, 3 объявление игрока, 4 договорились, 5 продано
        public int part = 0;
        public int partGrade = 0;
        public int eta = 0;
        public int work = 0;
        public int errors = 0;
        public int posted = 0;
        public int budget = 0;
        public int ceiling = 0;
        public int wave = 0;
        public int expires = 0;
        public int response = 0;
        public int views = 0;
        public int service = 0;
        public bool haggled = false;
        public int stage = 0;
        public int price = 0;
        public int floor = 0;
        public int paid = 0;
        public int spent = 0;
        public int ask = 0;
        public int offer = 0;
        public int ready = 0;
        public int born = 0;
        public int fault = -1;
        public int originalFault = -1;
        public int tests = 0;
        public int health = 100;
        public int speaker = 0;
        public int district = 0;
        public int style = 0;
        public int patience = 4;
        public int hue = 0;
        public int buyer = 0;
        public int quality = 0;
        public bool admitted = false;
        public bool boxed = false;
        public bool favorite = false;
        public bool discount = false;
        public bool disclosed = true;
        public string text = "";
        public List<string> chat = new List<string>();
    }
    [Serializable]
    public class Run
    {
        public int seconds = 0;
        public int chaseMs = 0;
        public int boss = 0;
        public float hunterX = 0;
        public float hunterZ = 0;
        public float speed = 0;
        public int knocks = 0;
        public int tries = 0;
        public int snacks = 0;
        public int coupon = 0;
        public int ride = 0;
        public int bonus = 0;
        public int visitMask = 0;
        public int boxAfter = 0;
        public int choreAfter = 0;
        public int gas = 0;
        public int target = 0;
        public int danceUntil = 0;
        public int invitation = 0;
        public int carTicks = 0;
        public bool slippers = false;
        public bool boxWon = false;
        public bool glebBeat = false;
        public bool melDance = false;
        public bool haggler = false;
        public bool wheel = false;
        public bool unlocked = false;
        public float parkX = 0;
        public float parkZ = 0;
        public float carYaw = 0;
        public int version = 2;
        public int cash = 0;
        public int seed = 0;
        public int serial = 0;
        public int minute = 450;
        public int refresh = 480;
        public int profit = 0;
        public int sold = 0;
        public int reputation = 50;
        public int skill = 0;
        public int shifts = 0;
        public int lastShift = -1;
        public string name = "";
        public int jacket = 0;
        public bool yard = false;
        public bool intro = true;
        public bool achieved = false;
        public float x = 0;
        public float z = 0;
        public float yaw = 0;
        public float pitch = 0;
        public List<Lot> lots = new List<Lot>();
    }
    // @end
}
