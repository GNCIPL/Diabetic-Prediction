DEFAULT_TEMPLATE_HTML = """
<html>
  <body>
    <p>Hello {{ full_name }},</p>
    <p>We detected a sign-in attempt to your account. Please verify your account activity:</p>
    <p>
      <a href="{{ click_url }}">Verify activity</a>
    </p>
    <img src="{{ track_open_url }}" alt="" style="display:none" />
    <p>If you did not initiate this request, you can safely ignore this message.</p>
  </body>
</html>
"""
