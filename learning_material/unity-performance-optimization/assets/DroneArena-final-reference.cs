using System.Collections.Generic;
using Unity.Profiling;
using UnityEngine;
using UnityEngine.Pool;

public sealed class DroneArena : MonoBehaviour
{
    public const int DroneCount = 240;
    public const int BeaconCount = 64;
    public const int PulsesPerSecond = 120;
    public const float PulseLifetime = 2f;

    [SerializeField] private Material droneMaterial;
    [SerializeField] private Material beaconMaterial;
    [SerializeField] private ArenaPulse pulsePrefab;

    private static readonly ProfilerMarker TargetScan = new("Arena.TargetScan");
    private static readonly ProfilerMarker PulseLifecycle = new("Arena.PulseLifecycle");

    private readonly Transform[] drones = new Transform[DroneCount];
    private readonly ArenaBeacon[] beacons = new ArenaBeacon[BeaconCount];
    private readonly List<ArenaPulse> livePulses = new(300);
    private ObjectPool<ArenaPulse> pulsePool;
    private int spawned;
    private float startTime;
    private float nextHudUpdate;
    private string status;
    private GUIStyle statusStyle;
    private GUIStyle detailStyle;

    private void Start()
    {
        for (int i = 0; i < BeaconCount; i++)
        {
            float x = (i % 8 - 3.5f) * 4.5f;
            float z = (i / 8 - 3.5f) * 3.1f;
            Transform marker = MakeShape(PrimitiveType.Cylinder, beaconMaterial, "Beacon",
                new Vector3(0.48f, 0.07f, 0.48f));
            marker.position = new Vector3(x, 0.08f, z);
            beacons[i] = marker.gameObject.AddComponent<ArenaBeacon>();
            beacons[i].Index = i;
        }

        for (int i = 0; i < DroneCount; i++)
        {
            drones[i] = MakeShape(PrimitiveType.Cube, droneMaterial, "Drone",
                new Vector3(0.24f, 0.16f, 0.61f));
        }

        pulsePool = new ObjectPool<ArenaPulse>(
            () => Instantiate(pulsePrefab),
            pulse => pulse.gameObject.SetActive(true),
            pulse => pulse.gameObject.SetActive(false),
            pulse => Destroy(pulse.gameObject),
            defaultCapacity: 256,
            maxSize: 300);

        QualitySettings.vSyncCount = 0;
        Application.targetFrameRate = 120;
        startTime = Time.unscaledTime;
        status = "Warming up";
    }

    private Transform MakeShape(PrimitiveType type, Material material, string label, Vector3 scale)
    {
        GameObject shape = GameObject.CreatePrimitive(type);
        shape.name = label;
        shape.GetComponent<Renderer>().sharedMaterial = material;
        Destroy(shape.GetComponent<Collider>());
        shape.transform.localScale = scale;
        return shape.transform;
    }

    private void Update()
    {
        float now = Time.unscaledTime - startTime;
        using (TargetScan.Auto())
        {
            UpdateDrones(now);
        }

        using (PulseLifecycle.Auto())
        {
            UpdatePulses(now);
        }

        if (now >= nextHudUpdate)
        {
            string phase = now < 5f ? "Warming up" : "Steady workload";
            status = $"{phase}  /  {(int)now:00}s  /  {livePulses.Count} active pulses";
            nextHudUpdate = now + 1f;
        }
    }

    private void UpdateDrones(float now)
    {
        for (int i = 0; i < drones.Length; i++)
        {
            Transform drone = drones[i];
            float lane = (i % 16 - 7.5f) * 2.05f;
            float row = (i / 16 - 7f) * 1.53f;
            Vector3 position = new(
                lane + Mathf.Sin(now * 0.82f + i * 0.17f) * 1.18f,
                0.55f,
                row + Mathf.Cos(now * 0.71f + i * 0.31f) * 0.92f);
            ArenaBeacon target = NearestBeacon(position);
            Vector3 heading = target.transform.position - position;
            heading.y = 0f;
            Quaternion rotation = heading.sqrMagnitude > 0.00001f
                ? Quaternion.LookRotation(heading)
                : Quaternion.identity;
            drone.SetPositionAndRotation(position, rotation);
        }
    }

    private ArenaBeacon NearestBeacon(Vector3 position)
    {
        ArenaBeacon[] candidates = beacons;
        ArenaBeacon best = candidates[0];
        float bestDistance = float.PositiveInfinity;

        foreach (ArenaBeacon candidate in candidates)
        {
            float distance = (candidate.transform.position - position).sqrMagnitude;
            if (distance < bestDistance || (distance == bestDistance && candidate.Index < best.Index))
            {
                best = candidate;
                bestDistance = distance;
            }
        }
        return best;
    }

    private void UpdatePulses(float now)
    {
        for (int i = livePulses.Count - 1; i >= 0; i--)
        {
            ArenaPulse pulse = livePulses[i];
            if (now < pulse.EndTime)
            {
                pulse.DrawAt(now);
                continue;
            }

            RemovePulse(pulse);
            int last = livePulses.Count - 1;
            livePulses[i] = livePulses[last];
            livePulses.RemoveAt(last);
        }

        int due = Mathf.FloorToInt(now * PulsesPerSecond);
        while (spawned < due)
        {
            int number = ++spawned;
            float bornAt = (float)number / PulsesPerSecond;
            if (now - bornAt >= PulseLifetime)
            {
                continue;
            }

            int index = number * 7 % BeaconCount;
            float angle = (number % 36) * 10f * Mathf.Deg2Rad;
            Vector3 heading = new(Mathf.Cos(angle), 0f, Mathf.Sin(angle));
            ArenaPulse pulse = CreatePulse();
            Vector3 origin = beacons[index].transform.position + Vector3.up * 0.22f;
            pulse.Begin(origin, heading, bornAt, PulseLifetime);
            pulse.DrawAt(now);
            livePulses.Add(pulse);
        }
    }

    private ArenaPulse CreatePulse()
    {
        return pulsePool.Get();
    }

    private void RemovePulse(ArenaPulse pulse)
    {
        pulsePool.Release(pulse);
    }

    private void OnGUI()
    {
        if (statusStyle == null)
        {
            statusStyle = new GUIStyle(GUI.skin.label) { fontSize = 22, fontStyle = FontStyle.Bold };
            statusStyle.normal.textColor = new Color(0.83f, 0.96f, 1f);
            detailStyle = new GUIStyle(GUI.skin.label) { fontSize = 13 };
            detailStyle.normal.textColor = new Color(0.56f, 0.77f, 0.88f);
        }
        GUI.Label(new Rect(20, 12, 540, 36), "Drone arena   /   Benchmark", statusStyle);
        GUI.Label(new Rect(21, 48, 620, 25), "240 drones   /   64 beacons   /   120 pulses per second", detailStyle);
        GUI.Label(new Rect(21, Screen.height - 34, 620, 25), status, detailStyle);
    }
}
