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
        if (!IsSpawned || !IsOwner)
            return;

        Keyboard keyboard = Keyboard.current;
        if (keyboard == null)
            return;

        float x = (keyboard.dKey.isPressed ? 1f : 0f) - (keyboard.aKey.isPressed ? 1f : 0f);
        float y = (keyboard.wKey.isPressed ? 1f : 0f) - (keyboard.sKey.isPressed ? 1f : 0f);
        Vector3 direction = Vector3.ClampMagnitude(new Vector3(x, y, 0f), 1f);
        transform.position += direction * speed * Time.deltaTime;
    }
}
