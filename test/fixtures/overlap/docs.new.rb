module Quill
  def self.render_all(pages)
    lines = pages.map do |page|
      page.headline
    end
    lines.join("\n")
  end

  class Page
    def initialize(title, body)
      @title = title
      @body = body
    end

    def word_count
      @body.split(/\s+/).reject(&:empty?).length
    end

    def headline
      "#{@title} - #{word_count} words, #{reading_minutes} min"
    end

    def reading_minutes
      (word_count / 200.0).ceil
    end

    def permalink
      cleaned = @title.downcase.strip
      cleaned = cleaned.gsub(/[^a-z0-9]+/, "-")
      cleaned.gsub(/^-|-$/, "")
    end
  end
end
