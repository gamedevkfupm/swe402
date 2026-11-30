using Unity.Netcode;
using UnityEngine;
using UnityEngine.InputSystem;

public sealed class LabNetworkPlayer : NetworkBehaviour
{
    [SerializeField] private float speed = 3f;

    public override void OnNetworkSpawn()
    {
        bool hostPlayer = OwnerClientId == NetworkManager.ServerClientId;
        Color color = hostPlayer ? new Color(0.20f, 0.55f, 1f) : new Color(1f, 0.48f, 0.12f);
        var properties = new MaterialPropertyBlock();
        properties.SetColor("_BaseColor", color);
        properties.SetColor("_Color", color);
        GetComponent<Renderer>().SetPropertyBlock(properties);

        if (IsOwner)
            transform.position = new Vector3(hostPlayer ? -2f : 2f, 0f, 0f);
    }

    private void Update()
    {
        // Add the movement code here during the lab.
    }
}
